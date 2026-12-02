<script>
import LibraryService from "@/services/library.service";

export default {
  data() {
    return {
      activeTab: "dashboard",
      overdueToastShown: false,
      books: [],
      genres: [],
      publishers: [],
      borrows: [],
      readers: [],
      staffList: [],

      // Bộ lọc & tìm kiếm trong Admin
      bookSearch: "",
      bookGenreFilter: "Tất cả",
      borrowSearch: "",
      borrowTypeFilter: "Tất cả",
      borrowStatusFilter: "Tất cả",

      // Danh sách icon gợi ý khi tạo Thể loại mới
      iconOptions: [
        { label: "Dấu sách (Mặc định)", value: "fas fa-bookmark" },
        { label: "Cổng truyền thống (Việt Nam)", value: "fas fa-torii-gate" },
        { label: "Bông tuyết (Văn học Nga)", value: "fas fa-snowflake" },
        { label: "Cuộn cổ thư (Cổ điển)", value: "fas fa-scroll" },
        { label: "Rồng / Huyền huyễn", value: "fas fa-dragon" },
        { label: "Kiến trúc cổ điển (Châu Âu)", value: "fas fa-landmark" },
        { label: "Khoa học / Công nghệ", value: "fas fa-atom" },
        { label: "Trinh thám / Bí ẩn", value: "fas fa-user-secret" },
        { label: "Lịch sử / Địa lý", value: "fas fa-globe-asia" },
        { label: "Kinh tế / Kỹ năng", value: "fas fa-lightbulb" },
        { label: "Triết học / Tâm lý", value: "fas fa-brain" },
        { label: "Thiếu nhi / Truyện tranh", value: "fas fa-hat-wizard" },
      ],

      // Form Sách
      showBookModal: false,
      editingBookId: null,
      bookForm: {
        MASACH: "",
        TENSACH: "",
        THELOAI: "",
        TACGIA: "",
        DONGIA: 80000,
        SOQUYEN: 5,
        NAMXUATBAN: 2024,
        SOTRANG: 300,
        NGONNGU: "Tiếng Việt",
        NOIBAT: false,
        MANXB: "",
        MOTA: "",
        HINHANH: "",
      },

      // Form Thể loại
      showGenreModal: false,
      editingGenreId: null,
      addingGenreFromBookModal: false,
      genreForm: {
        MATL: "",
        TENTHELOAI: "",
        ICON: "fas fa-bookmark",
        MOTA: "",
      },

      // Form NXB
      showPubModal: false,
      editingPubId: null,
      addingPubFromBookModal: false,
      pubForm: { MANXB: "", TENNXB: "", DIACHI: "" },

      showReaderModal: false,
      readerForm: {
        _id: null,
        MADOCGIA: "",
        HOLOT: "",
        TEN: "",
        NGAYSINH: "",
        PHAI: "Nam",
        DIACHI: "",
        DIENTHOAI: "",
        PASSWORD: "",
      },

      // Form Nhân viên
      showStaffModal: false,
      editingStaffId: null,
      staffForm: {
        MSNV: "",
        HoTenNV: "",
        Password: "",
        ChucVu: "Thủ thư",
        DiaChi: "",
        SoDienThoai: "",
      },
    };
  },
  computed: {
    totalBookCopies() {
      return this.books.reduce((sum, b) => sum + (Number(b.SOQUYEN) || 0), 0);
    },
    totalRevenue() {
      return this.borrows.reduce((sum, b) => sum + (Number(b.TONGTIEN) || 0), 0);
    },
    activeBorrows() {
      return this.borrows.filter((b) => b.TRANGTHAI === "Đang mượn");
    },
    overdueBorrows() {
      return this.borrows.filter((b) => this.isOverdue(b));
    },
    outOfStockBooks() {
      return this.books.filter((b) => Number(b.SOQUYEN) <= 0);
    },
    lowStockBooks() {
      return this.books.filter((b) => Number(b.SOQUYEN) <= 3);
    },
    filteredBooks() {
      const q = this.bookSearch.trim().toLowerCase();
      return this.books.filter((b) => {
        const matchGenre = this.bookGenreFilter === "Tất cả" || b.THELOAI === this.bookGenreFilter;
        const matchSearch =
          !q ||
          (b.TENSACH || "").toLowerCase().includes(q) ||
          (b.TACGIA || "").toLowerCase().includes(q) ||
          (b.MASACH || "").toLowerCase().includes(q) ||
          (b.MANXB || "").toLowerCase().includes(q) ||
          (b.THELOAI || "").toLowerCase().includes(q);
        return matchGenre && matchSearch;
      });
    },
    filteredBorrows() {
      const q = this.borrowSearch.trim().toLowerCase();
      return this.borrows.filter((item) => {
        const overdue = this.isOverdue(item);
        let matchStatus = true;
        if (this.borrowStatusFilter === "Đang mượn") {
          matchStatus = item.TRANGTHAI === "Đang mượn" && !overdue;
        } else if (this.borrowStatusFilter === "Quá hạn") {
          matchStatus = overdue;
        } else if (this.borrowStatusFilter === "Đã trả") {
          matchStatus = item.TRANGTHAI === "Đã trả";
        }
        const matchType =
          this.borrowTypeFilter === "Tất cả" ||
          (item.LOAIGIAODICH || "Mượn sách") === this.borrowTypeFilter;
        const matchSearch =
          !q ||
          (item.TENSACH || "").toLowerCase().includes(q) ||
          (item.MASACH || "").toLowerCase().includes(q) ||
          (item.TEN_DOCGIA || "").toLowerCase().includes(q) ||
          (item.MADOCGIA || "").toLowerCase().includes(q);
        return matchStatus && matchType && matchSearch;
      });
    },
    isCurrentBookPublisherMissing() {
      if (!this.bookForm.MANXB) return false;
      return !this.publishers.some((p) => p.TENNXB === this.bookForm.MANXB);
    },
    isCurrentBookGenreMissing() {
      if (!this.bookForm.THELOAI) return false;
      return !this.genres.some((g) => g.TENTHELOAI === this.bookForm.THELOAI);
    },
    totalOverduePenalty() {
      return this.overdueBorrows.reduce((sum, b) => sum + (Number(b.PHIPHAT) || 0), 0);
    },
  },
  mounted() {
    const saved = localStorage.getItem("library_user");
    if (!saved || JSON.parse(saved).role !== "admin") {
      this.notify("warning", "Truy cập bị từ chối", "Vui lòng đăng nhập bằng tài khoản Quản trị viên!");
      this.$router.push("/login");
      return;
    }
    this.loadAllData();
  },
  methods: {
    notify(type, title, message) {
      window.dispatchEvent(new CustomEvent("show-toast", { detail: { type, title, message } }));
    },
    getTodayVNStr() {
      const nowVN = new Date(Date.now() + 7 * 60 * 60 * 1000);
      return nowVN.toISOString().split("T")[0];
    },
    isOverdue(borrowItem) {
      if (!borrowItem || borrowItem.TRANGTHAI === "Đã trả" || !borrowItem.NGAYTRA) return false;
      return borrowItem.NGAYTRA < this.getTodayVNStr() || Number(borrowItem.SONGAYTRE) > 0;
    },
    jumpToOverdueBorrows() {
      this.activeTab = "borrows";
      this.borrowTypeFilter = "Tất cả";
      this.borrowStatusFilter = "Quá hạn";
    },
    getRemainingFreeDays(reader) {
      if (!reader || reader.REMAINING_FREE_DAYS === undefined || reader.REMAINING_FREE_DAYS === null) {
        return 100;
      }
      return Number(reader.REMAINING_FREE_DAYS);
    },
    countBooksOfGenre(genreName) {
      return this.books.filter((b) => b.THELOAI === genreName).length;
    },
    countBooksOfPublisher(pubName) {
      return this.books.filter((b) => b.MANXB === pubName).length;
    },
    countActiveBorrowsOfReader(madocgia) {
      return this.borrows.filter((b) => b.MADOCGIA === madocgia && b.TRANGTHAI === "Đang mượn").length;
    },
    async loadAllData() {
      try {
        const [books, genres, publishers, borrows, readers, staff] = await Promise.all([
          LibraryService.getBooks(),
          LibraryService.getGenres(),
          LibraryService.getPublishers(),
          LibraryService.getBorrows(),
          LibraryService.getReaders(),
          LibraryService.getStaff(),
        ]);
        this.books = books;
        this.genres = genres;
        this.publishers = publishers;
        this.borrows = borrows;
        this.readers = readers;
        this.staffList = staff;
        if (!this.overdueToastShown && this.overdueBorrows.length > 0) {
          this.overdueToastShown = true;
          this.notify(
            "warning",
            `Cảnh báo quá hạn (${this.overdueBorrows.length} phiếu)`,
            `Hiện có ${this.overdueBorrows.length} quyển sách đã quá hạn trả. Vui lòng kiểm tra mục Mượn / Trả!`
          );
        }

      } catch (err) {
        this.notify("error", "Lỗi tải dữ liệu", "Không thể kết nối đến máy chủ Backend.");
      }
    },

    // --- XỬ LÝ SÁCH ---
    openAddBook() {
      if (this.genres.length === 0) {
        this.notify("warning", "Chưa có Thể loại", "Vui lòng tạo ít nhất 1 Thể loại trước khi thêm sách!");
        this.activeTab = "genres";
        return;
      }
      if (this.publishers.length === 0) {
        this.notify("warning", "Chưa có Nhà xuất bản", "Vui lòng tạo ít nhất 1 Nhà xuất bản trước khi thêm sách!");
        this.activeTab = "publishers";
        return;
      }
      this.editingBookId = null;
      this.bookForm = {
        MASACH: `MS${Date.now().toString().slice(-4)}`,
        TENSACH: "",
        THELOAI: this.genres[0].TENTHELOAI,
        TACGIA: "",
        DONGIA: 85000,
        SOQUYEN: 5,
        NAMXUATBAN: 2024,
        SOTRANG: 320,
        NGONNGU: "Tiếng Việt",
        NOIBAT: false,
        MANXB: this.publishers[0].TENNXB,
        MOTA: "",
        HINHANH: "",
      };
      this.showBookModal = true;
    },
    openEditBook(b) {
      this.editingBookId = b._id;
      this.bookForm = {
        MASACH: b.MASACH || "",
        TENSACH: b.TENSACH || "",
        THELOAI: b.THELOAI || (this.genres[0]?.TENTHELOAI || ""),
        TACGIA: b.TACGIA || "",
        DONGIA: b.DONGIA || 0,
        SOQUYEN: b.SOQUYEN || 0,
        NAMXUATBAN: b.NAMXUATBAN || 2024,
        SOTRANG: b.SOTRANG || 300,
        NGONNGU: b.NGONNGU || "Tiếng Việt",
        NOIBAT: Boolean(b.NOIBAT),
        MANXB: b.MANXB || (this.publishers[0]?.TENNXB || ""),
        MOTA: b.MOTA || "",
        HINHANH: b.HINHANH || "",
      };
      this.showBookModal = true;
    },
    async saveBook() {
      try {
        if (this.editingBookId) {
          await LibraryService.updateBook(this.editingBookId, this.bookForm);
          this.notify("success", "Cập nhật thành công", `Đã lưu thay đổi cho cuốn "${this.bookForm.TENSACH}".`);
        } else {
          await LibraryService.createBook(this.bookForm);
          this.notify("success", "Thêm sách thành công", `Đã thêm "${this.bookForm.TENSACH}" vào kho Thiên Cơ Các.`);
        }
        this.showBookModal = false;
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Không thể lưu sách", err.response?.data?.message || "Vui lòng kiểm tra lại dữ liệu.");
      }
    },
    async removeBook(book) {
      if (!confirm(`Bạn có chắc muốn xóa cuốn "${book.TENSACH}" (${book.MASACH})?`)) return;
      try {
        await LibraryService.deleteBook(book._id);
        this.notify("success", "Đã xóa sách", `Đã xóa cuốn "${book.TENSACH}" khỏi kho.`);
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Bị chặn xóa", err.response?.data?.message || "Không thể xóa sách này.");
      }
    },

    // --- XỬ LÝ THỂ LOẠI SÁCH ---
    openAddGenre(fromBookModal = false) {
      this.editingGenreId = null;
      this.addingGenreFromBookModal = fromBookModal;
      const nextNum = String(this.genres.length + 1).padStart(2, "0");
      this.genreForm = {
        MATL: `TL${nextNum}`,
        TENTHELOAI: "",
        ICON: "fas fa-bookmark",
        MOTA: "",
      };
      this.showGenreModal = true;
    },
    openEditGenre(g) {
      this.editingGenreId = g._id;
      this.addingGenreFromBookModal = false;
      this.genreForm = {
        MATL: g.MATL || "",
        TENTHELOAI: g.TENTHELOAI || "",
        ICON: g.ICON || "fas fa-bookmark",
        MOTA: g.MOTA || "",
      };
      this.showGenreModal = true;
    },
    async saveGenre() {
      try {
        if (this.editingGenreId) {
          await LibraryService.updateGenre(this.editingGenreId, this.genreForm);
          this.notify("success", "Đã cập nhật Thể loại", "Tên thể loại mới đã tự động đồng bộ sang các đầu sách liên quan.");
        } else {
          const created = await LibraryService.createGenre(this.genreForm);
          this.notify("success", "Thêm Thể loại thành công", `Đã thêm thể loại "${created.TENTHELOAI}" vào Thiên Cơ Các.`);
          if (this.addingGenreFromBookModal) {
            this.bookForm.THELOAI = created.TENTHELOAI;
          }
        }
        this.showGenreModal = false;
        this.addingGenreFromBookModal = false;
        await this.loadAllData();
      } catch (err) {
        this.notify("error", "Không thể lưu Thể loại", err.response?.data?.message || "Dữ liệu thể loại không hợp lệ.");
      }
    },
    async removeGenre(g) {
      if (!confirm(`Xóa Thể loại "${g.TENTHELOAI}"?`)) return;
      try {
        await LibraryService.deleteGenre(g._id);
        this.notify("success", "Đã xóa Thể loại", `Đã xóa "${g.TENTHELOAI}" khỏi danh mục.`);
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Không thể xóa Thể loại", err.response?.data?.message || "Thể loại đang có sách liên kết.");
      }
    },

    // --- XỬ LÝ NHÀ XUẤT BẢN ---
    openAddPub(fromBookModal = false) {
      this.editingPubId = null;
      this.addingPubFromBookModal = fromBookModal;
      const nextNum = String(this.publishers.length + 1).padStart(2, "0");
      this.pubForm = { MANXB: `NXB${nextNum}`, TENNXB: "", DIACHI: "" };
      this.showPubModal = true;
    },
    openEditPub(p) {
      this.editingPubId = p._id;
      this.addingPubFromBookModal = false;
      this.pubForm = { ...p };
      this.showPubModal = true;
    },
    async savePub() {
      try {
        if (this.editingPubId) {
          await LibraryService.updatePublisher(this.editingPubId, this.pubForm);
          this.notify("success", "Đã cập nhật NXB", "Tên NXB mới đã tự động đồng bộ sang các đầu sách liên quan.");
        } else {
          const created = await LibraryService.createPublisher(this.pubForm);
          this.notify("success", "Thêm NXB thành công", `Đã thêm "${created.TENNXB}" vào hệ thống.`);
          if (this.addingPubFromBookModal) {
            this.bookForm.MANXB = created.TENNXB;
          }
        }
        this.showPubModal = false;
        this.addingPubFromBookModal = false;
        await this.loadAllData();
      } catch (err) {
        this.notify("error", "Không thể lưu NXB", err.response?.data?.message || "Dữ liệu NXB không hợp lệ.");
      }
    },
    async removePub(p) {
      if (!confirm(`Xóa Nhà xuất bản "${p.TENNXB}"?`)) return;
      try {
        await LibraryService.deletePublisher(p._id);
        this.notify("success", "Đã xóa NXB", `Đã xóa "${p.TENNXB}" khỏi danh sách.`);
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Không thể xóa NXB", err.response?.data?.message || "Nhà xuất bản đang có sách liên kết.");
      }
    },

    // --- XỬ LÝ MƯỢN / THUÊ / TRẢ ---
    async markAsReturned(item) {
      const msg =
        item.PHIPHAT > 0
          ? `Phiếu trễ ${item.SONGAYTRE} ngày — Phí trễ hạn: ${Number(item.PHIPHAT).toLocaleString()}đ. Tổng thu: ${Number(item.TONGTIEN).toLocaleString()}đ. Xác nhận đã trả sách?`
          : `Xác nhận độc giả đã trả cuốn "${item.TENSACH}"?`;
      if (!confirm(msg)) return;
      try {
        await LibraryService.updateBorrowStatus(item._id, "Đã trả");
        this.notify("success", "Xác nhận trả sách", `Đã trả cuốn "${item.TENSACH}" và cộng lại vào kho.`);
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Lỗi cập nhật", err.response?.data?.message || "Không thể duyệt trả sách.");
      }
    },
    async removeBorrow(item) {
      if (!confirm(`Xóa phiếu mượn sách "${item.TENSACH}" của độc giả ${item.MADOCGIA}?`)) return;
      try {
        await LibraryService.deleteBorrow(item._id);
        this.notify("success", "Đã xóa phiếu mượn", "Phiếu mượn đã được gỡ khỏi danh sách.");
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Lỗi xóa phiếu", err.response?.data?.message || "Không thể xóa phiếu mượn.");
      }
    },

    // --- XỬ LÝ ĐỘC GIẢ & NHÂN VIÊN ---
    async removeReader(r) {
      if (!confirm(`Xóa tài khoản Độc giả "${r.HOLOT} ${r.TEN}" (${r.MADOCGIA})?`)) return;
      try {
        await LibraryService.deleteReader(r._id);
        this.notify("success", "Đã xóa độc giả", `Đã xóa tài khoản "${r.HOLOT} ${r.TEN}".`);
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Không thể xóa độc giả", err.response?.data?.message || "Độc giả đang mượn sách chưa trả.");
      }
    },
    openAddStaff() {
      this.editingStaffId = null;
      this.staffForm = {
        MSNV: "",
        HoTenNV: "",
        Password: "",
        ChucVu: "Thủ thư",
        DiaChi: "",
        SoDienThoai: "",
      };
      this.showStaffModal = true;
    },
    openEditStaff(s) {
      this.editingStaffId = s._id;
      this.staffForm = { ...s, Password: "" };
      this.showStaffModal = true;
    },

    openEditReaderModal(reader) {
      this.readerForm = {
        _id: reader._id,
        MADOCGIA: reader.MADOCGIA || "",
        HOLOT: reader.HOLOT || "",
        TEN: reader.TEN || "",
        NGAYSINH: reader.NGAYSINH || "",
        PHAI: reader.PHAI || "Nam",
        DIACHI: reader.DIACHI || "",
        DIENTHOAI: reader.DIENTHOAI || "",
        PASSWORD: "", // Để trống để giữ nguyên mật khẩu hiện tại
      };
      this.showReaderModal = true;
    },

    async saveReader() {
      try {
        await LibraryService.updateReader(this.readerForm._id, {
          HOLOT: this.readerForm.HOLOT,
          TEN: this.readerForm.TEN,
          NGAYSINH: this.readerForm.NGAYSINH,
          PHAI: this.readerForm.PHAI,
          DIACHI: this.readerForm.DIACHI,
          DIENTHOAI: this.readerForm.DIENTHOAI,
          PASSWORD: this.readerForm.PASSWORD,
        });
        this.showReaderModal = false;
        this.notify(
          "success",
          "Cập nhật thành công",
          `Đã lưu thông tin độc giả ${this.readerForm.HOLOT} ${this.readerForm.TEN}.`
        );
        await this.loadAllData();
      } catch (error) {
        const msg =
          error.response?.data?.message || "Không thể cập nhật thông tin độc giả!";
        this.notify("error", "Lỗi cập nhật", msg);
      }
    },
    async saveStaff() {
      try {
        if (this.editingStaffId) {
          await LibraryService.updateStaff(this.editingStaffId, this.staffForm);
          this.notify("success", "Cập nhật nhân viên", `Đã cập nhật hồ sơ của "${this.staffForm.HoTenNV}".`);
        } else {
          await LibraryService.createStaff(this.staffForm);
          this.notify("success", "Thêm nhân viên", `Đã cấp tài khoản quản trị cho "${this.staffForm.HoTenNV}".`);
        }
        this.showStaffModal = false;
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Lỗi lưu nhân viên", err.response?.data?.message || "Vui lòng kiểm tra lại thông tin.");
      }
    },
    async removeStaff(s) {
      if (!confirm(`Xóa tài khoản Nhân viên "${s.HoTenNV}" (${s.MSNV})?`)) return;
      try {
        await LibraryService.deleteStaff(s._id);
        this.notify("success", "Đã xóa nhân viên", `Đã xóa tài khoản "${s.HoTenNV}".`);
        this.loadAllData();
      } catch (err) {
        this.notify("error", "Không thể xóa", err.response?.data?.message || "Không thể xóa nhân viên này.");
      }
    },
  },
};
</script>

<template>
  <div class="animate-fade-up">
    <!-- BANNER ĐẦU TRANG QUẢN TRỊ -->
    <div class="admin-hero-bar d-flex flex-wrap justify-content-between align-items-center mb-4">
      <div>
        <div class="small text-uppercase font-weight-bold mb-1" style="color: #ebd29b; letter-spacing: 1px">
          <i class="fas fa-crown mr-1"></i> Bảng Điều Hành Thiên Cơ Các
        </div>
        <h3 class="font-serif font-weight-bold mb-0">Hệ Thống Quản Trị Thư Viện</h3>
      </div>
      <div class="mt-2 mt-md-0">
        <button class="btn btn-sm btn-gold rounded-pill px-3 mr-2" @click="openAddBook">
          <i class="fas fa-plus mr-1"></i> Nhập sách mới
        </button>
        <button class="btn btn-sm btn-outline-light rounded-pill px-3" @click="loadAllData">
          <i class="fas fa-sync-alt mr-1"></i> Làm mới dữ liệu
        </button>
      </div>
    </div>

    <!-- THANH MENU 6 TABS GỌN ĐẸP -->
    <div class="admin-nav-pills mb-4">
      <button
        type="button"
        class="admin-nav-btn"
        :class="{ active: activeTab === 'dashboard' }"
        @click="activeTab = 'dashboard'"
      >
        <i class="fas fa-chart-pie"></i>
        <span>Bảng điều khiển</span>
      </button>

      <button
        type="button"
        class="admin-nav-btn"
        :class="{ active: activeTab === 'books' }"
        @click="activeTab = 'books'"
      >
        <i class="fas fa-book"></i>
        <span>Quản lý Sách</span>
        <span class="tab-badge">{{ books.length }}</span>
      </button>

      <button
        type="button"
        class="admin-nav-btn"
        :class="{ active: activeTab === 'genres' }"
        @click="activeTab = 'genres'"
      >
        <i class="fas fa-tags"></i>
        <span>Thể loại</span>
        <span class="tab-badge">{{ genres.length }}</span>
      </button>

      <button
        type="button"
        class="admin-nav-btn"
        :class="{ active: activeTab === 'publishers' }"
        @click="activeTab = 'publishers'"
      >
        <i class="fas fa-building"></i>
        <span>Nhà Xuất Bản</span>
        <span class="tab-badge">{{ publishers.length }}</span>
      </button>

      <button
        type="button"
        class="admin-nav-btn"
        :class="{ active: activeTab === 'borrows' }"
        @click="activeTab = 'borrows'"
      >
        <i class="fas fa-exchange-alt"></i>
        <span>Mượn / Trả</span>
        <span class="tab-badge">{{ borrows.length }}</span>
        <span
          v-if="overdueBorrows.length > 0"
          class="badge badge-danger badge-pill ml-1"
          title="Số phiếu đang quá hạn trả"
        >
          {{ overdueBorrows.length }} quá hạn
        </span>
      </button>

      <button
        type="button"
        class="admin-nav-btn"
        :class="{ active: activeTab === 'users' }"
        @click="activeTab = 'users'"
      >
        <i class="fas fa-users"></i>
        <span>Độc giả & Nhân viên</span>
        <span class="tab-badge">{{ readers.length + staffList.length }}</span>
      </button>
    </div>

    <!-- CẢNH BÁO PHIẾU MƯỢN / THUÊ QUÁ HẠN -->
    <div
      v-if="overdueBorrows.length > 0"
      class="alert alert-danger d-flex flex-wrap justify-content-between align-items-center shadow-sm mb-4"
      style="border-radius: 14px; border-left: 5px solid #dc3545"
    >
      <div class="d-flex align-items-center">
        <i class="fas fa-exclamation-triangle fa-lg mr-3 text-danger"></i>
        <div>
          <strong class="d-block">
            Cảnh báo: Hiện có {{ overdueBorrows.length }} phiếu mượn/thuê đã quá hạn trả!
          </strong>
          <small>
            Phí trả muộn tạm tính đang phát sinh:
            <strong>{{ totalOverduePenalty.toLocaleString() }} đ</strong>. Vui lòng liên hệ độc giả thu hồi sách.
          </small>
        </div>
      </div>
      <button
        type="button"
        class="btn btn-sm btn-danger rounded-pill px-3 font-weight-bold mt-2 mt-md-0"
        @click="jumpToOverdueBorrows"
      >
        <i class="fas fa-filter mr-1"></i> Xem danh sách quá hạn
      </button>
    </div>

    <!-- ==================== TAB 1: BẢNG ĐIỀU KHIỂN ==================== -->
    <div v-if="activeTab === 'dashboard'">
      <div class="row mb-4">
        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card kpi-books" style="cursor: pointer" @click="activeTab = 'books'">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="kpi-label mb-1">Tổng số Đầu sách</div>
                <div class="kpi-number">{{ books.length }}</div>
              </div>
              <div class="kpi-icon-box"><i class="fas fa-book-open"></i></div>
            </div>
            <div class="kpi-sub">
              <i class="fas fa-cubes mr-1"></i><strong>{{ totalBookCopies }}</strong> bản in • {{ genres.length }} thể loại • {{ publishers.length }} NXB
            </div>
          </div>
        </div>

        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card kpi-readers" style="cursor: pointer" @click="activeTab = 'users'">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="kpi-label mb-1">Tổng số Độc giả</div>
                <div class="kpi-number">{{ readers.length }}</div>
              </div>
              <div class="kpi-icon-box"><i class="fas fa-user-graduate"></i></div>
            </div>
            <div class="kpi-sub">
              <i class="fas fa-user-shield mr-1"></i>Đội ngũ quản trị: <strong>{{ staffList.length }}</strong> nhân viên
            </div>
          </div>
        </div>

        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card kpi-borrowing" style="cursor: pointer" @click="activeTab = 'borrows'">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="kpi-label mb-1">Sách đang được mượn</div>
                <div class="kpi-number">{{ activeBorrows.length }}</div>
              </div>
              <div class="kpi-icon-box"><i class="fas fa-hand-holding-heart"></i></div>
            </div>
            <div class="kpi-sub">
              <i class="fas fa-clock mr-1"></i>Quá hạn trả: <strong>{{ overdueBorrows.length }}</strong> phiếu
            </div>
          </div>
        </div>

        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card kpi-outstock" style="cursor: pointer" @click="activeTab = 'books'">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="kpi-label mb-1">Sách đã hết hàng</div>
                <div class="kpi-number">{{ outOfStockBooks.length }}</div>
              </div>
              <div class="kpi-icon-box"><i class="fas fa-exclamation-triangle"></i></div>
            </div>
            <div class="kpi-sub">
              <i class="fas fa-layer-group mr-1"></i>Sắp hết (≤ 3 quyển): <strong>{{ lowStockBooks.length }}</strong> đầu sách
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-lg-7 mb-4">
          <div class="admin-panel-card h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="font-serif font-weight-bold mb-0">
                <i class="fas fa-clock text-warning mr-2"></i>Phiếu Mượn Đang Lưu Hành
              </h6>
              <button class="btn btn-sm btn-link text-primary p-0" @click="activeTab = 'borrows'">
                Xem tất cả →
              </button>
            </div>
            <div v-if="activeBorrows.length === 0" class="text-center text-muted py-4 small">
              Hiện chưa có phiếu mượn nào đang mở.
            </div>
            <div v-else class="table-responsive">
              <table class="table admin-table">
                <thead>
                  <tr>
                    <th>Độc giả</th>
                    <th>Tên sách</th>
                    <th>Hẹn trả</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in activeBorrows.slice(0, 5)" :key="item._id">
                    <td class="text-nowrap font-weight-bold">{{ item.TEN_DOCGIA || item.MADOCGIA }}</td>
                    <td>{{ item.TENSACH }}</td>
                    <td class="text-nowrap">{{ item.NGAYTRA }}</td>
                    <td class="text-nowrap">
                      <span
                        class="badge badge-pill px-2 py-1"
                        :class="isOverdue(item) ? 'badge-danger' : 'badge-warning'"
                      >
                        {{ isOverdue(item) ? "Quá hạn" : "Đang mượn" }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-5 mb-4">
          <div class="admin-panel-card h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="font-serif font-weight-bold mb-0">
                <i class="fas fa-bell text-danger mr-2"></i>Cảnh Báo Tồn Kho (≤ 3 quyển)
              </h6>
              <button class="btn btn-sm btn-link text-primary p-0" @click="activeTab = 'books'">
                Bổ sung kho →
              </button>
            </div>
            <div v-if="lowStockBooks.length === 0" class="text-center text-success py-4 small">
              <i class="fas fa-check-circle fa-2x mb-2 d-block"></i>
              Tất cả đầu sách trong kho đều còn dồi dào!
            </div>
            <div v-else class="table-responsive">
              <table class="table admin-table">
                <thead>
                  <tr>
                    <th>Tên sách</th>
                    <th class="text-center">Còn lại</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="b in lowStockBooks.slice(0, 5)" :key="b._id">
                    <td class="font-weight-bold">{{ b.TENSACH }}</td>
                    <td class="text-center text-nowrap">
                      <span
                        class="badge badge-pill px-2 py-1"
                        :class="b.SOQUYEN <= 0 ? 'badge-danger' : 'badge-warning'"
                      >
                        {{ b.SOQUYEN }} quyển
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 2: QUẢN LÝ SÁCH ==================== -->
    <div v-if="activeTab === 'books'" class="admin-panel-card">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3" style="gap: 10px">
        <div>
          <h5 class="font-serif font-weight-bold mb-0">Danh Mục Sách</h5>
          <small class="text-muted">Hiển thị {{ filteredBooks.length }} / {{ books.length }} đầu sách</small>
        </div>

        <div class="d-flex flex-wrap align-items-center" style="gap: 8px">
          <input
            v-model="bookSearch"
            type="text"
            class="form-control form-control-sm rounded-pill px-3"
            placeholder="Tìm tên sách, mã, tác giả, NXB..."
            style="width: 230px"
          />
          <select
            v-model="bookGenreFilter"
            class="form-control form-control-sm rounded-pill px-3"
            style="width: auto"
          >
            <option value="Tất cả">Tất cả thể loại</option>
            <option v-for="g in genres" :key="g._id" :value="g.TENTHELOAI">
              {{ g.TENTHELOAI }}
            </option>
          </select>
          <button class="btn btn-primary btn-sm rounded-pill px-3 font-weight-bold" @click="openAddBook">
            <i class="fas fa-plus mr-1"></i> Thêm sách mới
          </button>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-hover admin-table">
          <thead>
            <tr>
              <th>Mã Sách</th>
              <th>Tên Sách & Thể Loại</th>
              <th>Tác giả</th>
              <th>Nhà Xuất Bản</th>
              <th class="text-right">Đơn giá</th>
              <th class="text-center">Số quyển</th>
              <th class="text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in filteredBooks" :key="b._id">
              <td class="text-nowrap">
                <span class="badge badge-light border font-weight-bold">{{ b.MASACH }}</span>
              </td>
              <td>
                <div class="font-weight-bold text-dark">{{ b.TENSACH }}</div>
                <small class="text-muted">{{ b.THELOAI || "Chưa phân loại" }}</small>
              </td>
              <td>{{ b.TACGIA }}</td>
              <td class="text-nowrap">{{ b.MANXB }}</td>
              <td class="text-right text-nowrap font-weight-bold text-danger">
                {{ Number(b.DONGIA).toLocaleString() }} đ
              </td>
              <td class="text-center text-nowrap">
                <span
                  class="badge badge-pill px-2 py-1"
                  :class="{
                    'badge-danger': Number(b.SOQUYEN) <= 0,
                    'badge-warning text-dark': Number(b.SOQUYEN) >= 1 && Number(b.SOQUYEN) <= 3,
                    'badge-success': Number(b.SOQUYEN) > 3,
                  }"
                  :title="
                    Number(b.SOQUYEN) <= 0
                      ? 'Đã hết sách'
                      : Number(b.SOQUYEN) <= 3
                      ? 'Sắp hết sách (cần nhập thêm)'
                      : 'Còn nhiều trong kho'
                  "
                >
                  {{ b.SOQUYEN }}
                </span>
              </td>
              <td class="text-center text-nowrap">
                <button class="btn btn-sm btn-warning mr-1" title="Chỉnh sửa" @click="openEditBook(b)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" title="Xóa sách" @click="removeBook(b)">
                  <i class="fas fa-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ==================== TAB 3: QUẢN LÝ THỂ LOẠI SÁCH ==================== -->
    <div v-if="activeTab === 'genres'" class="admin-panel-card">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 class="font-serif font-weight-bold mb-0">Danh Mục Thể Loại Sách</h5>
          <small class="text-muted">Thêm, sửa, xóa thể loại — tự động cập nhật ra Trang chủ và Form thêm sách</small>
        </div>
        <button class="btn btn-primary btn-sm rounded-pill px-3 font-weight-bold" @click="openAddGenre(false)">
          <i class="fas fa-plus mr-1"></i> Thêm Thể loại mới
        </button>
      </div>

      <div class="table-responsive">
        <table class="table table-hover admin-table">
          <thead>
            <tr>
              <th>Mã TL</th>
              <th>Biểu tượng</th>
              <th>Tên Thể Loại</th>
              <th>Mô tả ngắn</th>
              <th class="text-center">Số đầu sách</th>
              <th class="text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="g in genres" :key="g._id">
              <td class="text-nowrap">
                <span class="badge badge-light border font-weight-bold">{{ g.MATL }}</span>
              </td>
              <td class="text-center">
                <span
                  class="d-inline-flex align-items-center justify-content-center rounded-circle"
                  style="width: 34px; height: 34px; background: #f8f1e1; color: #c8963e"
                >
                  <i :class="g.ICON || 'fas fa-bookmark'"></i>
                </span>
              </td>
              <td class="font-weight-bold text-dark text-nowrap">{{ g.TENTHELOAI }}</td>
              <td class="text-muted small">{{ g.MOTA || "—" }}</td>
              <td class="text-center text-nowrap">
                <span class="badge badge-info badge-pill px-2 py-1">
                  {{ countBooksOfGenre(g.TENTHELOAI) }} đầu sách
                </span>
              </td>
              <td class="text-center text-nowrap">
                <button class="btn btn-sm btn-warning mr-1" title="Chỉnh sửa" @click="openEditGenre(g)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" title="Xóa thể loại" @click="removeGenre(g)">
                  <i class="fas fa-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ==================== TAB 4: QUẢN LÝ NHÀ XUẤT BẢN ==================== -->
    <div v-if="activeTab === 'publishers'" class="admin-panel-card">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 class="font-serif font-weight-bold mb-0">Danh Sách Nhà Xuất Bản</h5>
          <small class="text-muted">Liên kết trực tiếp với danh mục Sách — tự động đồng bộ khi đổi tên NXB</small>
        </div>
        <button class="btn btn-primary btn-sm rounded-pill px-3 font-weight-bold" @click="openAddPub(false)">
          <i class="fas fa-plus mr-1"></i> Thêm NXB mới
        </button>
      </div>

      <div class="table-responsive">
        <table class="table table-hover admin-table">
          <thead>
            <tr>
              <th>Mã NXB</th>
              <th>Tên Nhà Xuất Bản</th>
              <th>Địa chỉ</th>
              <th class="text-center">Số đầu sách</th>
              <th class="text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in publishers" :key="p._id">
              <td class="text-nowrap">
                <span class="badge badge-light border font-weight-bold">{{ p.MANXB }}</span>
              </td>
              <td class="font-weight-bold text-dark text-nowrap">{{ p.TENNXB }}</td>
              <td>{{ p.DIACHI }}</td>
              <td class="text-center text-nowrap">
                <span class="badge badge-info badge-pill px-2 py-1">
                  {{ countBooksOfPublisher(p.TENNXB) }} đầu sách
                </span>
              </td>
              <td class="text-center text-nowrap">
                <button class="btn btn-sm btn-warning mr-1" title="Chỉnh sửa" @click="openEditPub(p)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" title="Xóa NXB" @click="removePub(p)">
                  <i class="fas fa-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ==================== TAB 5: QUẢN LÝ MƯỢN / THUÊ / TRẢ ==================== -->
    <div v-if="activeTab === 'borrows'" class="admin-panel-card">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3" style="gap: 10px">
        <div>
          <h5 class="font-serif font-weight-bold mb-0">Theo Dõi Mượn & Thuê Sách</h5>
          <small class="text-muted">
            Tổng phí thuê & trễ hạn: <strong class="text-danger">{{ totalRevenue.toLocaleString() }} đ</strong>
          </small>
        </div>

        <div class="d-flex flex-wrap align-items-center" style="gap: 8px">
          <input
            v-model="borrowSearch"
            type="text"
            class="form-control form-control-sm rounded-pill px-3"
            placeholder="Tìm độc giả hoặc tên sách..."
            style="width: 210px"
          />
          <select
            v-model="borrowTypeFilter"
            class="form-control form-control-sm rounded-pill px-3"
            style="width: auto"
          >
            <option value="Tất cả">Tất cả hình thức</option>
            <option value="Mượn sách">Mượn miễn phí</option>
            <option value="Thuê sách">Thuê sách</option>
          </select>
          <select
            v-model="borrowStatusFilter"
            class="form-control form-control-sm rounded-pill px-3"
            style="width: auto"
          >
            <option value="Tất cả">Tất cả trạng thái</option>
            <option value="Đang mượn">Đang mượn (trong hạn)</option>
            <option value="Quá hạn">Quá hạn trả</option>
            <option value="Đã trả">Đã trả</option>
          </select>
        </div>
      </div>

      <div v-if="filteredBorrows.length === 0" class="text-center text-muted py-4">
        Không có phiếu mượn/thuê nào phù hợp với bộ lọc hiện tại.
      </div>
      <div v-else class="table-responsive">
        <table class="table table-hover admin-table">
          <thead>
            <tr>
              <th>Độc giả</th>
              <th>Sách & Hình thức</th>
              <th>Mượn → Hẹn trả</th>
              <th class="text-right">Phí thuê</th>
              <th class="text-right">Phí trễ</th>
              <th class="text-right">Tổng tiền</th>
              <th>Trạng thái</th>
              <th class="text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr
                v-for="item in filteredBorrows"
                :key="item._id"
                :class="{ 'table-danger': isOverdue(item) }"
              >
              <td>
                <div class="font-weight-bold text-dark text-nowrap">{{ item.TEN_DOCGIA || "Độc giả" }}</div>
                <small class="text-muted">{{ item.MADOCGIA }}</small>
              </td>
              <td>
                <div class="font-weight-bold">{{ item.TENSACH }}</div>
                <span
                  class="badge badge-pill mt-1"
                  :class="item.LOAIGIAODICH === 'Thuê sách' ? 'badge-primary' : 'badge-info'"
                >
                  {{ item.LOAIGIAODICH || "Mượn sách" }} ({{ item.SONGAY || 7 }} ngày)
                </span>
              </td>
              <td class="text-nowrap small">
                <div>{{ item.NGAYMUON }}</div>
                <div :class="{ 'text-danger font-weight-bold': isOverdue(item) }">→ {{ item.NGAYTRA }}</div>
              </td>
              <td class="text-right text-nowrap">{{ Number(item.PHITHUE || 0).toLocaleString() }} đ</td>
              <td class="text-right text-nowrap" :class="item.PHIPHAT > 0 ? 'text-danger font-weight-bold' : 'text-muted'">
                {{ Number(item.PHIPHAT || 0).toLocaleString() }} đ
                <small v-if="item.SONGAYTRE > 0" class="d-block">({{ item.SONGAYTRE }} ngày)</small>
              </td>
              <td class="text-right text-nowrap font-weight-bold text-dark">
                {{ Number(item.TONGTIEN || 0).toLocaleString() }} đ
              </td>
              <td class="text-nowrap">
                <span
                  class="badge badge-pill px-2 py-1"
                  :class="{
                    'badge-success': item.TRANGTHAI === 'Đã trả',
                    'badge-danger': isOverdue(item),
                    'badge-warning': item.TRANGTHAI === 'Đang mượn' && !isOverdue(item),
                  }"
                >
                  {{ isOverdue(item) ? `Quá hạn ${item.SONGAYTRE || 1} ngày` : item.TRANGTHAI }}                </span>
              </td>
              <td class="text-center text-nowrap">
                <button
                  v-if="item.TRANGTHAI !== 'Đã trả'"
                  class="btn btn-sm btn-success mr-1"
                  @click="markAsReturned(item)"
                >
                  <i class="fas fa-check mr-1"></i>Trả sách
                </button>
                <button class="btn btn-sm btn-danger" title="Xóa phiếu" @click="removeBorrow(item)">
                  <i class="fas fa-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ==================== TAB 6: ĐỘC GIẢ & NHÂN VIÊN ==================== -->
    <div v-if="activeTab === 'users'">
      <div class="admin-panel-card mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="font-serif font-weight-bold mb-0">Danh Sách Nhân Viên / Admin</h5>
          <button class="btn btn-primary btn-sm rounded-pill px-3 font-weight-bold" @click="openAddStaff">
            <i class="fas fa-plus mr-1"></i> Thêm Nhân viên
          </button>
        </div>
        <div class="table-responsive">
          <table class="table table-hover admin-table">
            <thead>
              <tr>
                <th>MSNV</th>
                <th>Họ tên NV</th>
                <th>Chức vụ</th>
                <th>Điện thoại</th>
                <th>Địa chỉ</th>
                <th class="text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in staffList" :key="s._id">
                <td class="text-nowrap">
                  <span class="badge badge-dark px-2 py-1">{{ s.MSNV }}</span>
                </td>
                <td class="font-weight-bold text-nowrap">{{ s.HoTenNV }}</td>
                <td class="text-nowrap">{{ s.ChucVu }}</td>
                <td class="text-nowrap">{{ s.SoDienThoai }}</td>
                <td>{{ s.DiaChi }}</td>
                <td class="text-center text-nowrap">
                  <button class="btn btn-sm btn-warning mr-1" @click="openEditStaff(s)">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button v-if="s.MSNV !== 'admin'" class="btn btn-sm btn-danger" @click="removeStaff(s)">
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="admin-panel-card">
        <h5 class="font-serif font-weight-bold mb-3">Danh Sách Độc Giả</h5>
        <div class="table-responsive">
          <table class="table table-hover admin-table">
            <thead>
              <tr>
                <th>Mã ĐG</th>
                <th>Họ và Tên</th>
                <th>Ngày sinh</th>
                <th>Phái</th>
                <th>Điện thoại</th>
                <th>Địa chỉ</th>
                <th class="text-center">Hạn mức năm</th>
                <th class="text-center">Đang mượn</th>
                <th class="text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in readers" :key="r._id">
                <td class="text-nowrap">
                  <span class="badge badge-light border font-weight-bold">{{ r.MADOCGIA }}</span>
                </td>
                <td class="font-weight-bold text-nowrap">{{ r.HOLOT }} {{ r.TEN }}</td>
                <td class="text-nowrap">{{ r.NGAYSINH }}</td>
                <td class="text-nowrap">{{ r.PHAI }}</td>
                <td class="text-nowrap">{{ r.DIENTHOAI }}</td>
                <td>{{ r.DIACHI }}</td>
                <td class="text-center text-nowrap">
                  <span
                    class="badge badge-pill px-2 py-1"
                    :class="getRemainingFreeDays(r) > 0 ? 'badge-success' : 'badge-danger'"
                  >
                    Còn {{ getRemainingFreeDays(r) }}/100 ngày
                  </span>
                </td>
                <td class="text-center text-nowrap">
                  <span
                    class="badge badge-pill px-2 py-1"
                    :class="countActiveBorrowsOfReader(r.MADOCGIA) > 0 ? 'badge-warning' : 'badge-secondary'"
                  >
                    {{ countActiveBorrowsOfReader(r.MADOCGIA) }} quyển
                  </span>
                </td>
                <td class="text-nowrap">
                  <button
                    type="button"
                    class="btn btn-sm btn-warning mr-1"
                    title="Chỉnh sửa thông tin độc giả"
                    @click="openEditReaderModal(r)"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-danger"
                    title="Xóa độc giả"
                    @click="deleteReader(r)"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ĐƯA TOÀN BỘ MODAL RA BODY ĐỂ LUÔN CĂN CHUẨN GIỮA MÀN HÌNH -->
    <Teleport to="body">
      <!-- ==================== MODAL THÊM / SỬA SÁCH ==================== -->
      <div v-if="showBookModal" class="admin-modal-backdrop" @click.self="showBookModal = false">
        <div class="admin-modal-box p-4">
          <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
            <h5 class="font-serif font-weight-bold mb-0">
              <i class="fas fa-book text-warning mr-2"></i>
              {{ editingBookId ? "Chỉnh Sửa Thông Tin Sách" : "Thêm Đầu Sách Mới" }}
            </h5>
            <button class="btn btn-sm btn-light" @click="showBookModal = false">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form @submit.prevent="saveBook">
            <div class="form-row">
              <div class="form-group col-md-4">
                <label class="small font-weight-bold">Mã sách (*)</label>
                <input v-model="bookForm.MASACH" class="form-control" required />
              </div>
              <div class="form-group col-md-8">
                <label class="small font-weight-bold">Tên sách (*)</label>
                <input v-model="bookForm.TENSACH" class="form-control" placeholder="Nhập tên tác phẩm..." required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group col-md-6">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label class="small font-weight-bold mb-0">Thể loại (*)</label>
                  <a href="#" class="small font-weight-bold text-primary" @click.prevent="openAddGenre(true)">
                    + Thêm thể loại mới
                  </a>
                </div>
                <select v-model="bookForm.THELOAI" class="form-control" required>
                  <option disabled value="">-- Chọn Thể loại --</option>
                  <option v-for="g in genres" :key="g._id" :value="g.TENTHELOAI">
                    {{ g.TENTHELOAI }}
                  </option>
                </select>
                <small v-if="isCurrentBookGenreMissing" class="text-danger font-weight-bold d-block mt-1">
                  Thể loại "{{ bookForm.THELOAI }}" chưa có trong danh mục. Vui lòng chọn lại!
                </small>
              </div>

              <div class="form-group col-md-6">
                <label class="small font-weight-bold">Tác giả / Nguồn gốc (*)</label>
                <input v-model="bookForm.TACGIA" class="form-control" placeholder="Nhập tên tác giả..." required />
              </div>
            </div>

            <div class="form-group">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <label class="small font-weight-bold mb-0">Nhà xuất bản (*) — Liên kết danh mục NXB</label>
                <a href="#" class="small font-weight-bold text-primary" @click.prevent="openAddPub(true)">
                  + Thêm NXB mới
                </a>
              </div>
              <select v-model="bookForm.MANXB" class="form-control" required>
                <option disabled value="">-- Chọn Nhà xuất bản có sẵn --</option>
                <option v-for="p in publishers" :key="p._id" :value="p.TENNXB">
                  {{ p.TENNXB }} ({{ p.MANXB }})
                </option>
              </select>
              <small v-if="isCurrentBookPublisherMissing" class="text-danger font-weight-bold d-block mt-1">
                <i class="fas fa-exclamation-circle mr-1"></i>
                NXB cũ "{{ bookForm.MANXB }}" không có trong danh mục. Vui lòng chọn lại một NXB hợp lệ!
              </small>
            </div>

            <div class="form-row">
              <div class="form-group col-md-3">
                <label class="small font-weight-bold">Đơn giá (VNĐ)</label>
                <input v-model.number="bookForm.DONGIA" type="number" min="0" class="form-control" required />
              </div>
              <div class="form-group col-md-3">
                <label class="small font-weight-bold">Số quyển</label>
                <input v-model.number="bookForm.SOQUYEN" type="number" min="0" class="form-control" required />
              </div>
              <div class="form-group col-md-3">
                <label class="small font-weight-bold">Năm XB</label>
                <input v-model.number="bookForm.NAMXUATBAN" type="number" min="1800" max="2030" class="form-control" required />
              </div>
              <div class="form-group col-md-3">
                <label class="small font-weight-bold">Số trang</label>
                <input v-model.number="bookForm.SOTRANG" type="number" min="1" class="form-control" required />
              </div>
            </div>

            <div class="form-group">
              <label class="small font-weight-bold">Giới thiệu & Tóm tắt tác phẩm</label>
              <textarea
                v-model="bookForm.MOTA"
                rows="3"
                class="form-control"
                placeholder="Viết tóm tắt nội dung sách để độc giả tham khảo trước khi mượn..."
              ></textarea>
            </div>

            <div class="form-row align-items-center">
              <div class="form-group col-md-8 mb-md-0">
                <label class="small font-weight-bold">Link ảnh bìa (Để trống để dùng bìa 3D tự động)</label>
                <input v-model="bookForm.HINHANH" class="form-control" placeholder="https://... (không bắt buộc)" />
              </div>
              <div class="form-group col-md-4 mb-0 pt-md-4">
                <div class="custom-control custom-checkbox">
                  <input id="bookFeaturedCheck" v-model="bookForm.NOIBAT" type="checkbox" class="custom-control-input" />
                  <label class="custom-control-label small font-weight-bold" for="bookFeaturedCheck">
                    Đánh dấu Sách nổi bật
                  </label>
                </div>
              </div>
            </div>

            <div class="text-right mt-4 pt-3 border-top">
              <button type="button" class="btn btn-light rounded-pill px-4 mr-2" @click="showBookModal = false">
                Hủy
              </button>
              <button type="submit" class="btn btn-gold rounded-pill px-4">
                <i class="fas fa-save mr-1"></i> Lưu thông tin
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- ==================== MODAL THÊM / SỬA THỂ LOẠI ==================== -->
      <div
        v-if="showGenreModal"
        class="admin-modal-backdrop"
        style="z-index: 2100"
        @click.self="showGenreModal = false"
      >
        <div class="admin-modal-box p-4" style="max-width: 520px">
          <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
            <h5 class="font-serif font-weight-bold mb-0">
              <i class="fas fa-tags text-warning mr-2"></i>
              {{ editingGenreId ? "Chỉnh Sửa Thể Loại" : "Thêm Thể Loại Sách Mới" }}
            </h5>
            <button class="btn btn-sm btn-light" @click="showGenreModal = false">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <form @submit.prevent="saveGenre">
            <div class="form-row">
              <div class="form-group col-md-4">
                <label class="small font-weight-bold">Mã thể loại (*)</label>
                <input v-model="genreForm.MATL" class="form-control" placeholder="VD: TL06" required />
              </div>
              <div class="form-group col-md-8">
                <label class="small font-weight-bold">Tên Thể loại (*)</label>
                <input
                  v-model="genreForm.TENTHELOAI"
                  class="form-control"
                  placeholder="VD: Trinh thám, Khoa học viễn tưởng..."
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label class="small font-weight-bold">Biểu tượng hiển thị trên Trang chủ</label>
              <div class="d-flex align-items-center" style="gap: 10px">
                <span
                  class="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                  style="width: 38px; height: 38px; background: #0f172a; color: #ebd29b"
                >
                  <i :class="genreForm.ICON"></i>
                </span>
                <select v-model="genreForm.ICON" class="form-control">
                  <option v-for="ic in iconOptions" :key="ic.value" :value="ic.value">
                    {{ ic.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="small font-weight-bold">Mô tả ngắn</label>
              <textarea
                v-model="genreForm.MOTA"
                rows="2"
                class="form-control"
                placeholder="Giới thiệu ngắn về dòng sách này..."
              ></textarea>
            </div>

            <div class="text-right pt-2 border-top">
              <button type="button" class="btn btn-light rounded-pill px-4 mr-2" @click="showGenreModal = false">
                Hủy
              </button>
              <button type="submit" class="btn btn-gold rounded-pill px-4">
                <i class="fas fa-save mr-1"></i> Lưu Thể loại
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- ==================== MODAL THÊM / SỬA NXB ==================== -->
      <div
        v-if="showPubModal"
        class="admin-modal-backdrop"
        style="z-index: 2100"
        @click.self="showPubModal = false"
      >
        <div class="admin-modal-box p-4" style="max-width: 500px">
          <h5 class="font-serif font-weight-bold mb-3 pb-2 border-bottom">
            {{ editingPubId ? "Chỉnh Sửa Nhà Xuất Bản" : "Thêm Nhà Xuất Bản Mới" }}
          </h5>
          <form @submit.prevent="savePub">
            <div class="form-group">
              <label class="small font-weight-bold">Mã NXB (*)</label>
              <input v-model="pubForm.MANXB" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="small font-weight-bold">Tên Nhà Xuất Bản (*)</label>
              <input v-model="pubForm.TENNXB" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="small font-weight-bold">Địa chỉ (*)</label>
              <input v-model="pubForm.DIACHI" class="form-control" required />
            </div>
            <div class="text-right pt-2">
              <button type="button" class="btn btn-light rounded-pill px-4 mr-2" @click="showPubModal = false">Hủy</button>
              <button type="submit" class="btn btn-gold rounded-pill px-4">Lưu lại</button>
            </div>
          </form>
        </div>
      </div>

      <!-- ==================== MODAL THÊM / SỬA NHÂN VIÊN ==================== -->
      <div v-if="showStaffModal" class="admin-modal-backdrop" @click.self="showStaffModal = false">
        <div class="admin-modal-box p-4" style="max-width: 540px">
          <h5 class="font-serif font-weight-bold mb-3 pb-2 border-bottom">
            {{ editingStaffId ? "Chỉnh Sửa Nhân Viên" : "Thêm Nhân Viên Mới" }}
          </h5>
          <form @submit.prevent="saveStaff">
            <div class="form-group">
              <label class="small font-weight-bold">Mã số nhân viên (MSNV - Dùng để đăng nhập)</label>
              <input v-model="staffForm.MSNV" class="form-control" :disabled="!!editingStaffId" required />
            </div>
            <div class="form-group">
              <label class="small font-weight-bold">Họ tên Nhân viên</label>
              <input v-model="staffForm.HoTenNV" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="small font-weight-bold">Mật khẩu {{ editingStaffId ? "(Để trống nếu không đổi)" : "(*)" }}</label>
              <input v-model="staffForm.Password" type="password" class="form-control" :required="!editingStaffId" />
            </div>
            <div class="form-row">
              <div class="form-group col-6">
                <label class="small font-weight-bold">Chức vụ</label>
                <input v-model="staffForm.ChucVu" class="form-control" required />
              </div>
              <div class="form-group col-6">
                <label class="small font-weight-bold">Số điện thoại</label>
                <input v-model="staffForm.SoDienThoai" class="form-control" required />
              </div>
            </div>
            <div class="form-group">
              <label class="small font-weight-bold">Địa chỉ</label>
              <input v-model="staffForm.DiaChi" class="form-control" required />
            </div>
            <div class="text-right pt-2">
              <button type="button" class="btn btn-light rounded-pill px-4 mr-2" @click="showStaffModal = false">Hủy</button>
              <button type="submit" class="btn btn-gold rounded-pill px-4">Lưu lại</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
    <!-- MODAL CHỈNH SỬA THÔNG TIN ĐỘC GIẢ -->
    <Teleport to="body">
      <div
        v-if="showReaderModal"
        class="modal-overlay"
        style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 2060; padding: 1rem;"
        @click.self="showReaderModal = false"
      >
        <div
          class="bg-white shadow-lg w-100"
          style="max-width: 560px; border-radius: 16px; overflow: hidden;"
        >
          <div class="d-flex justify-content-between align-items-center px-4 py-3 border-bottom">
            <h5 class="mb-0 font-weight-bold" style="color: #0f172a;">
              <i class="fas fa-user-edit mr-2 text-warning"></i>
              Chỉnh Sửa Độc Giả ({{ readerForm.MADOCGIA }})
            </h5>
            <button
              type="button"
              class="btn btn-sm btn-light"
              @click="showReaderModal = false"
            >
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form @submit.prevent="saveReader" class="p-4">
            <div class="form-row">
              <div class="form-group col-md-7">
                <label class="font-weight-bold small">Họ lót (*)</label>
                <input
                  v-model="readerForm.HOLOT"
                  type="text"
                  class="form-control"
                  required
                />
              </div>
              <div class="form-group col-md-5">
                <label class="font-weight-bold small">Tên (*)</label>
                <input
                  v-model="readerForm.TEN"
                  type="text"
                  class="form-control"
                  required
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group col-md-6">
                <label class="font-weight-bold small">Ngày sinh</label>
                <input
                  v-model="readerForm.NGAYSINH"
                  type="date"
                  class="form-control"
                />
              </div>
              <div class="form-group col-md-6">
                <label class="font-weight-bold small">Giới tính</label>
                <select v-model="readerForm.PHAI" class="form-control">
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group col-md-6">
                <label class="font-weight-bold small">Số điện thoại (*)</label>
                <input
                  v-model="readerForm.DIENTHOAI"
                  type="text"
                  class="form-control"
                  required
                />
              </div>
              <div class="form-group col-md-6">
                <label class="font-weight-bold small">Đặt lại mật khẩu mới</label>
                <input
                  v-model="readerForm.PASSWORD"
                  type="password"
                  class="form-control"
                  placeholder="Để trống nếu giữ nguyên"
                  minlength="6"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="font-weight-bold small">Địa chỉ</label>
              <input
                v-model="readerForm.DIACHI"
                type="text"
                class="form-control"
              />
            </div>

            <div class="d-flex justify-content-end pt-2">
              <button
                type="button"
                class="btn btn-light rounded-pill px-4 mr-2"
                @click="showReaderModal = false"
              >
                Hủy
              </button>
              <button
                type="submit"
                class="btn rounded-pill px-4 font-weight-bold text-dark"
                style="background: linear-gradient(135deg, #ebd29b, #c8963e);"
              >
                <i class="fas fa-save mr-1"></i> Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
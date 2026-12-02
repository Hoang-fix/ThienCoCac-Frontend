<script>
import LibraryService from "@/services/library.service";

export default {
  props: { id: { type: String, required: true } },
  data() {
    const today = new Date().toISOString().split("T")[0];
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
    return {
      book: null,
      relatedBooks: [],
      quota: null,
      loading: true,
      submitting: false,

      // Chế độ giao dịch: "Mượn sách" | "Thuê sách"
      transactionMode: "Mượn sách",
      ngayMuon: today,
      ngayTra: nextWeek,
      selectedPackage: 7,
      rentalPackages: [
        { days: 3, price: 12000, label: "3 ngày" },
        { days: 7, price: 20000, label: "7 ngày" },
        { days: 14, price: 30000, label: "14 ngày" },
        { days: 30, price: 50000, label: "30 ngày" },
      ],
    };
  },
  computed: {
    borrowDays() {
      if (!this.ngayMuon || !this.ngayTra) return 0;
      const start = new Date(this.ngayMuon + "T00:00:00");
      const end = new Date(this.ngayTra + "T00:00:00");
      return Math.round((end - start) / 86400000);
    },
    rentalReturnDate() {
      if (!this.ngayMuon) return "";
      const d = new Date(this.ngayMuon + "T00:00:00");
      d.setDate(d.getDate() + Number(this.selectedPackage));
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    },
    selectedPackageObj() {
      return this.rentalPackages.find((p) => p.days === this.selectedPackage) || this.rentalPackages[1];
    },
    isOutOfFreeQuota() {
      return this.quota && this.quota.remainingDays <= 0;
    },
    exceedsRemainingQuota() {
      return (
        this.transactionMode === "Mượn sách" &&
        this.quota &&
        this.borrowDays > this.quota.remainingDays
      );
    },
  },
  watch: {
    id() {
      this.fetchBookData();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  },
  mounted() {
    this.fetchBookData();
    this.fetchReaderQuota();
  },
  methods: {
    notify(type, title, message) {
      window.dispatchEvent(new CustomEvent("show-toast", { detail: { type, title, message } }));
    },
    async fetchReaderQuota() {
      const saved = localStorage.getItem("library_user");
      if (!saved) return;
      const auth = JSON.parse(saved);
      if (auth.role === "reader" && auth.user?.MADOCGIA) {
        try {
          this.quota = await LibraryService.getReaderQuota(auth.user.MADOCGIA);
          if (this.quota.remainingDays <= 0) {
            this.transactionMode = "Thuê sách";
          }
        } catch (err) {
          console.error(err);
        }
      }
    },
    async fetchBookData() {
      this.loading = true;
      try {
        this.book = await LibraryService.getBook(this.id);
        if (this.book?.THELOAI) {
          const sameGenre = await LibraryService.getBooks("", this.book.THELOAI);
          this.relatedBooks = sameGenre.filter((b) => b._id !== this.book._id).slice(0, 3);
        }
      } catch (err) {
        this.notify("error", "Không tìm thấy sách", "Đầu sách bạn tìm không tồn tại hoặc đã bị xóa.");
        this.$router.push("/");
      } finally {
        this.loading = false;
      }
    },
    async handleSubmitTransaction() {
      const saved = localStorage.getItem("library_user");
      if (!saved) {
        this.notify("warning", "Cần đăng nhập", "Vui lòng đăng nhập bằng tài khoản Độc giả để mượn hoặc thuê sách.");
        this.$router.push("/login");
        return;
      }
      const auth = JSON.parse(saved);
      if (auth.role !== "reader") {
        this.notify("warning", "Tài khoản quản trị", "Vui lòng đăng nhập bằng tài khoản Độc giả để mượn/thuê sách.");
        return;
      }

      if (this.transactionMode === "Mượn sách") {
        if (this.isOutOfFreeQuota) {
          this.transactionMode = "Thuê sách";
          this.notify("warning", "Hết hạn mức miễn phí", "Bạn đã dùng hết 100 ngày mượn/năm. Vui lòng chọn gói Thuê sách!");
          return;
        }
        if (this.borrowDays <= 0 || this.borrowDays > 30) {
          this.notify("error", "Ngày mượn chưa hợp lệ", "Mỗi lượt mượn miễn phí từ 1 đến tối đa 30 ngày.");
          return;
        }
        if (this.exceedsRemainingQuota) {
          this.notify(
            "warning",
            "Vượt số ngày miễn phí còn lại",
            `Bạn chỉ còn ${this.quota.remainingDays} ngày miễn phí. Hãy giảm số ngày hoặc chọn Thuê sách.`
          );
          return;
        }
      }

      this.submitting = true;
      try {
        const payload =
          this.transactionMode === "Thuê sách"
            ? {
                MADOCGIA: auth.user.MADOCGIA,
                TEN_DOCGIA: `${auth.user.HOLOT} ${auth.user.TEN}`,
                MASACH: this.book.MASACH,
                LOAIGIAODICH: "Thuê sách",
                GOITHUE: this.selectedPackage,
                NGAYMUON: this.ngayMuon,
              }
            : {
                MADOCGIA: auth.user.MADOCGIA,
                TEN_DOCGIA: `${auth.user.HOLOT} ${auth.user.TEN}`,
                MASACH: this.book.MASACH,
                LOAIGIAODICH: "Mượn sách",
                NGAYMUON: this.ngayMuon,
                NGAYTRA: this.ngayTra,
              };

        await LibraryService.createBorrow(payload);
        this.notify(
          "success",
          this.transactionMode === "Thuê sách" ? "Thuê sách thành công!" : "Đăng ký mượn thành công!",
          this.transactionMode === "Thuê sách"
            ? `Đã thuê "${this.book.TENSACH}" (${this.selectedPackageObj.label} — ${this.selectedPackageObj.price.toLocaleString()}đ).`
            : `Đã mượn "${this.book.TENSACH}" (${this.borrowDays} ngày miễn phí).`
        );
        this.$router.push("/my-borrows");
      } catch (err) {
        this.notify("error", "Không thể thực hiện", err.response?.data?.message || "Đã có lỗi xảy ra.");
      } finally {
        this.submitting = false;
      }
    },
    getExtraColorIndex(str = "") {
      let hash = 0;
      for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
      return (Math.abs(hash) % 4) + 1;
    },
    getThemeClass(theloai) {
      const map = {
        "Văn học Việt Nam": "theme-vn",
        "Văn học Nga": "theme-ru",
        "Văn học Trung Quốc cổ điển": "theme-cn-classic",
        "Văn học mạng Trung Quốc": "theme-cn-web",
        "Văn học Pháp": "theme-fr",
      };
      return map[theloai] || `theme-extra-${this.getExtraColorIndex(theloai)}`;
    },
    getBadgeClass(theloai) {
      const map = {
        "Văn học Việt Nam": "badge-vn",
        "Văn học Nga": "badge-ru",
        "Văn học Trung Quốc cổ điển": "badge-cn-classic",
        "Văn học mạng Trung Quốc": "badge-cn-web",
        "Văn học Pháp": "badge-fr",
      };
      return map[theloai] || `badge-extra-${this.getExtraColorIndex(theloai)}`;
    },
  },
};
</script>

<template>
  <div>
    <!-- Nút quay lại -->
    <div class="mb-3 d-flex justify-content-between align-items-center">
      <router-link to="/" class="btn btn-sm btn-outline-dark rounded-pill px-3 font-weight-bold">
        <i class="fas fa-arrow-left mr-1"></i> Quay lại Kho sách
      </router-link>
      <span v-if="book" class="small text-muted">
        Kho sách / <strong>{{ book.THELOAI }}</strong> / {{ book.TENSACH }}
      </span>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-warning"></div>
    </div>

    <!-- KHỐI CHI TIẾT CHÍNH -->
    <div v-else-if="book" class="detail-glass-card mb-5 animate-fade-up">
      <div class="row no-gutters">
        <!-- Cột trái: Bìa sách 3D lớn -->
        <div class="col-lg-4 detail-cover-panel">
          <div class="book-3d book-3d-large mb-4" :class="getThemeClass(book.THELOAI)">
            <img v-if="book.HINHANH" :src="book.HINHANH" class="book-3d-img" :alt="book.TENSACH" />
            <template v-else>
              <div class="book-cover-genre">{{ book.THELOAI }}</div>
              <div class="book-cover-title">{{ book.TENSACH }}</div>
              <div class="book-cover-author">{{ book.TACGIA }}</div>
            </template>
          </div>

          <div class="text-center">
            <span
              class="badge badge-pill px-3 py-2 font-weight-bold"
              :class="book.SOQUYEN > 0 ? 'badge-success' : 'badge-danger'"
            >
              <i class="fas mr-1" :class="book.SOQUYEN > 0 ? 'fa-check-circle' : 'fa-times-circle'"></i>
              {{ book.SOQUYEN > 0 ? `Sẵn sàng (Còn ${book.SOQUYEN} quyển)` : "Hiện đã hết sách" }}
            </span>
          </div>
        </div>

        <!-- Cột phải: Thông tin, Tóm tắt & Mượn/Thuê sách -->
        <div class="col-lg-8 p-4 p-md-5">
          <div class="d-flex flex-wrap align-items-center mb-2" style="gap: 10px">
            <span class="badge-genre" :class="getBadgeClass(book.THELOAI)">
              <i class="fas fa-bookmark mr-1"></i>{{ book.THELOAI }}
            </span>
            <span class="badge badge-light border text-secondary px-2 py-1">Mã sách: {{ book.MASACH }}</span>
            <span v-if="book.NOIBAT" class="badge badge-warning px-2 py-1">
              <i class="fas fa-star mr-1"></i>Tác phẩm tiêu biểu
            </span>
          </div>

          <h1 class="font-serif font-weight-bold text-dark mb-2">{{ book.TENSACH }}</h1>
          <p class="text-secondary mb-4">
            Tác giả: <strong class="text-dark">{{ book.TACGIA }}</strong>
            <span class="mx-2">|</span>
            Nhà xuất bản: <strong class="text-dark">{{ book.MANXB }}</strong>
          </p>

          <!-- Lưới thông số -->
          <div class="row mb-4">
            <div class="col-6 col-sm-3 mb-2">
              <div class="spec-chip text-center">
                <div class="small text-muted">Năm XB</div>
                <div class="font-weight-bold">{{ book.NAMXUATBAN }}</div>
              </div>
            </div>
            <div class="col-6 col-sm-3 mb-2">
              <div class="spec-chip text-center">
                <div class="small text-muted">Số trang</div>
                <div class="font-weight-bold">{{ book.SOTRANG || 320 }} trang</div>
              </div>
            </div>
            <div class="col-6 col-sm-3 mb-2">
              <div class="spec-chip text-center">
                <div class="small text-muted">Ngôn ngữ</div>
                <div class="font-weight-bold">{{ book.NGONNGU || "Tiếng Việt" }}</div>
              </div>
            </div>
            <div class="col-6 col-sm-3 mb-2">
              <div class="spec-chip text-center">
                <div class="small text-muted">Giá trị sách</div>
                <div class="font-weight-bold text-danger">{{ Number(book.DONGIA).toLocaleString() }} đ</div>
              </div>
            </div>
          </div>

          <!-- Phần Giới thiệu & Tóm tắt -->
          <div class="mb-4">
            <h5 class="font-serif font-weight-bold mb-2">
              <i class="fas fa-align-left text-warning mr-2"></i>Giới thiệu & Tóm tắt tác phẩm
            </h5>
            <div class="synopsis-box">
              {{ book.MOTA || "Đang cập nhật phần giới thiệu chi tiết cho tác phẩm này." }}
            </div>
          </div>

          <!-- KHUNG MƯỢN MIỄN PHÍ / THUÊ SÁCH -->
          <div v-if="book.SOQUYEN > 0" class="p-4 rounded-lg border" style="background: #f8fafc">
            <!-- Thanh hiển thị hạn mức 100 ngày/năm của Độc giả -->
            <div v-if="quota" class="mb-3 p-3 rounded" style="background: #fff; border: 1px solid #e7dfd0">
              <div class="d-flex justify-content-between align-items-center small mb-1">
                <span class="font-weight-bold text-dark">
                  <i class="fas fa-hourglass-half text-warning mr-1"></i>
                  Hạn mức mượn miễn phí năm {{ quota.year }}
                </span>
                <span
                  class="font-weight-bold"
                  :class="quota.remainingDays > 0 ? 'text-success' : 'text-danger'"
                >
                  Còn {{ quota.remainingDays }} / {{ quota.totalLimit }} ngày
                </span>
              </div>
              <div class="progress" style="height: 8px; border-radius: 999px">
                <div
                  class="progress-bar"
                  :class="quota.remainingDays > 20 ? 'bg-success' : quota.remainingDays > 0 ? 'bg-warning' : 'bg-danger'"
                  :style="{ width: Math.min(100, (quota.usedDays / quota.totalLimit) * 100) + '%' }"
                ></div>
              </div>
              <small v-if="isOutOfFreeQuota" class="text-danger font-weight-bold d-block mt-1">
                Bạn đã dùng hết 100 ngày mượn miễn phí trong năm. Vui lòng chọn hình thức Thuê sách!
              </small>
            </div>

            <!-- Chọn chế độ Mượn miễn phí hoặc Thuê sách -->
            <div class="mode-switch-bar mb-3">
              <button
                type="button"
                class="mode-switch-btn"
                :class="{ active: transactionMode === 'Mượn sách' }"
                :disabled="isOutOfFreeQuota"
                @click="transactionMode = 'Mượn sách'"
              >
                <i class="fas fa-book-reader mr-1"></i>
                Mượn miễn phí
                <span class="badge badge-success ml-1">0đ</span>
              </button>
              <button
                type="button"
                class="mode-switch-btn"
                :class="{ active: transactionMode === 'Thuê sách' }"
                @click="transactionMode = 'Thuê sách'"
              >
                <i class="fas fa-coins mr-1"></i>
                Thuê sách theo gói
              </button>
            </div>

            <!-- CHẾ ĐỘ 1: MƯỢN SÁCH MIỄN PHÍ -->
            <div v-if="transactionMode === 'Mượn sách'">
              <div class="form-row">
                <div class="form-group col-md-6">
                  <label class="small font-weight-bold text-secondary">Ngày bắt đầu mượn</label>
                  <input v-model="ngayMuon" type="date" class="form-control" />
                </div>
                <div class="form-group col-md-6">
                  <label class="small font-weight-bold text-secondary">Ngày hẹn trả (Tối đa 30 ngày/lượt)</label>
                  <input v-model="ngayTra" type="date" class="form-control" />
                </div>
              </div>

              <div class="d-flex justify-content-between align-items-center small mb-3 px-2">
                <span>Số ngày mượn lượt này: <strong>{{ borrowDays > 0 ? borrowDays : 0 }} ngày</strong></span>
                <span class="font-weight-bold text-success">Phí mượn: Miễn phí (0đ)</span>
              </div>

              <div v-if="exceedsRemainingQuota" class="alert alert-warning small py-2 mb-3">
                <i class="fas fa-exclamation-triangle mr-1"></i>
                Số ngày chọn ({{ borrowDays }} ngày) vượt quá số ngày miễn phí còn lại ({{ quota.remainingDays }} ngày).
                <a href="#" class="font-weight-bold text-dark" @click.prevent="transactionMode = 'Thuê sách'">
                  Chuyển sang Thuê sách →
                </a>
              </div>
            </div>

            <!-- CHẾ ĐỘ 2: THUÊ SÁCH TRẢ PHÍ -->
            <div v-else>
              <label class="small font-weight-bold text-secondary mb-2 d-block">
                Chọn gói thời gian thuê sách (Không trừ vào hạn mức 100 ngày miễn phí):
              </label>
              <div class="row mb-3">
                <div v-for="pkg in rentalPackages" :key="pkg.days" class="col-6 col-sm-3 mb-2">
                  <div
                    class="rental-package-card"
                    :class="{ selected: selectedPackage === pkg.days }"
                    @click="selectedPackage = pkg.days"
                  >
                    <div class="small font-weight-bold text-muted">{{ pkg.label }}</div>
                    <div class="font-weight-bold text-danger" style="font-size: 1.05rem">
                      {{ pkg.price.toLocaleString() }}đ
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-md-6">
                  <label class="small font-weight-bold text-secondary">Ngày bắt đầu thuê</label>
                  <input v-model="ngayMuon" type="date" class="form-control" />
                </div>
                <div class="form-group col-md-6">
                  <label class="small font-weight-bold text-secondary">Ngày hết hạn thuê (Tự động)</label>
                  <input :value="rentalReturnDate" type="date" class="form-control bg-white" disabled />
                </div>
              </div>

              <div class="d-flex justify-content-between align-items-center p-2 px-3 mb-3 rounded" style="background: #fcf6e8; border: 1px dashed #c8963e">
                <span class="small font-weight-bold">Tổng phí thuê ({{ selectedPackageObj.label }}):</span>
                <span class="h5 font-weight-bold text-danger mb-0">
                  {{ selectedPackageObj.price.toLocaleString() }} đ
                </span>
              </div>
            </div>

            <button
              class="btn btn-gold btn-lg btn-block rounded-pill shadow-sm"
              :disabled="submitting"
              @click="handleSubmitTransaction"
            >
              <i class="fas mr-2" :class="transactionMode === 'Thuê sách' ? 'fa-coins' : 'fa-book-reader'"></i>
              {{
                submitting
                  ? "Đang xử lý..."
                  : transactionMode === "Thuê sách"
                  ? `Xác Nhận Thuê Sách (${selectedPackageObj.price.toLocaleString()}đ)`
                  : "Xác Nhận Mượn Miễn Phí"
              }}
            </button>

            <!-- Quy định phí trả muộn minh bạch -->
            <div class="mt-3 pt-3 border-top small text-muted">
              <div class="font-weight-bold text-dark mb-1">
                <i class="fas fa-exclamation-circle text-warning mr-1"></i>
                Quy định phí trả muộn (Áp dụng cho cả Mượn & Thuê sách):
              </div>
              <div class="d-flex flex-wrap" style="gap: 6px">
                <span class="badge badge-light border">Trễ 1 ngày: 2.000đ</span>
                <span class="badge badge-light border">Trễ 3 ngày: 10.000đ</span>
                <span class="badge badge-light border">Trễ 7 ngày: 20.000đ</span>
                <span class="badge badge-light border">Trễ 14 ngày: 50.000đ</span>
                <span class="badge badge-light border">Trễ 30 ngày: 100.000đ</span>
              </div>
            </div>
          </div>

          <div v-else class="alert alert-danger rounded-lg mb-0">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            Tất cả bản in của tác phẩm này hiện đang được mượn/thuê hết. Vui lòng quay lại sau!
          </div>
        </div>
      </div>
    </div>

    <!-- SÁCH CÙNG THỂ LOẠI -->
    <section v-if="relatedBooks.length > 0" class="mt-5">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h4 class="font-serif font-weight-bold mb-0">
          <i class="fas fa-book-open text-warning mr-2"></i>Tác phẩm cùng thể loại {{ book.THELOAI }}
        </h4>
      </div>
      <div class="row">
        <div v-for="rb in relatedBooks" :key="rb._id" class="col-md-4 mb-3">
          <div class="book-card p-3 flex-row align-items-center">
            <router-link
              :to="{ name: 'book.detail', params: { id: rb._id } }"
              class="text-decoration-none mr-3 flex-shrink-0"
            >
              <div
                class="book-3d"
                :class="getThemeClass(rb.THELOAI)"
                style="width: 78px; height: 112px; padding: 8px 6px 8px 12px"
              >
                <img v-if="rb.HINHANH" :src="rb.HINHANH" class="book-3d-img" :alt="rb.TENSACH" />
                <template v-else>
                  <div class="book-cover-title" style="font-size: 0.65rem">{{ rb.TENSACH }}</div>
                  <div class="book-cover-author" style="font-size: 0.52rem">{{ rb.TACGIA }}</div>
                </template>
              </div>
            </router-link>

            <div class="flex-grow-1" style="min-width: 0">
              <router-link
                :to="{ name: 'book.detail', params: { id: rb._id } }"
                class="text-decoration-none text-dark"
              >
                <h6 class="font-serif font-weight-bold mb-1 text-truncate">{{ rb.TENSACH }}</h6>
              </router-link>
              <div class="small text-muted mb-2 text-truncate">{{ rb.TACGIA }}</div>
              <router-link
                :to="{ name: 'book.detail', params: { id: rb._id } }"
                class="btn btn-sm btn-outline-dark rounded-pill px-3"
              >
                Xem chi tiết
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
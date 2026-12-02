<script>
import LibraryService from "@/services/library.service";

export default {
  data() {
    return {
      books: [],
      dbGenres: [],
      loading: true,
      searchQuery: "",
      selectedGenre: "Tất cả",
      sortBy: "featured",
      onlyAvailable: false,
      currentPage: 1,
      perPage: 9,
      quickKeywords: [
        "Tam Quốc Diễn Nghĩa",
        "Phàm Nhân Tu Tiên",
        "Chiến Tranh Và Hòa Bình",
        "Những Người Khốn Khổ",
        "Truyện Kiều",
        "Mục Thần Ký",
      ],
    };
  },
  computed: {
    genres() {
      return [
        { name: "Tất cả", icon: "fas fa-layer-group" },
        ...this.dbGenres.map((g) => ({
          name: g.TENTHELOAI,
          icon: g.ICON || "fas fa-bookmark",
        })),
      ];
    },
    filteredBooks() {
      let list = [...this.books];

      if (this.selectedGenre !== "Tất cả") {
        list = list.filter((b) => b.THELOAI === this.selectedGenre);
      }

      if (this.onlyAvailable) {
        list = list.filter((b) => b.SOQUYEN > 0);
      }

      const q = this.searchQuery.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (b) =>
            (b.TENSACH || "").toLowerCase().includes(q) ||
            (b.TACGIA || "").toLowerCase().includes(q) ||
            (b.MASACH || "").toLowerCase().includes(q) ||
            (b.THELOAI || "").toLowerCase().includes(q)
        );
      }

      if (this.sortBy === "featured") {
        list.sort((a, b) => (b.NOIBAT ? 1 : 0) - (a.NOIBAT ? 1 : 0));
      } else if (this.sortBy === "name") {
        list.sort((a, b) => a.TENSACH.localeCompare(b.TENSACH, "vi"));
      } else if (this.sortBy === "newest") {
        list.sort((a, b) => (b.NAMXUATBAN || 0) - (a.NAMXUATBAN || 0));
      }

      return list;
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredBooks.length / this.perPage));
    },
    paginatedBooks() {
      const start = (this.currentPage - 1) * this.perPage;
      return this.filteredBooks.slice(start, start + this.perPage);
    },
  },
  watch: {
    selectedGenre() {
      this.currentPage = 1;
    },
    searchQuery() {
      this.currentPage = 1;
    },
    onlyAvailable() {
      this.currentPage = 1;
    },
    sortBy() {
      this.currentPage = 1;
    },
  },
  mounted() {
    this.fetchInitialData();
  },
  methods: {
    async fetchInitialData() {
      this.loading = true;
      try {
        const [books, genres] = await Promise.all([
          LibraryService.getBooks(),
          LibraryService.getGenres(),
        ]);
        this.books = books;
        this.dbGenres = genres;
      } catch (err) {
        window.dispatchEvent(
          new CustomEvent("show-toast", {
            detail: {
              type: "error",
              title: "Lỗi kết nối",
              message: "Không thể tải dữ liệu sách từ máy chủ.",
            },
          })
        );
      } finally {
        this.loading = false;
      }
    },
    countByGenre(genreName) {
      if (genreName === "Tất cả") return this.books.length;
      return this.books.filter((b) => b.THELOAI === genreName).length;
    },
    applyQuickSearch(keyword) {
      this.selectedGenre = "Tất cả";
      this.searchQuery = keyword;
      this.scrollToCatalog();
    },
    resetFilters() {
      this.searchQuery = "";
      this.selectedGenre = "Tất cả";
      this.onlyAvailable = false;
      this.sortBy = "featured";
    },
    scrollToCatalog() {
      const el = document.getElementById("book-catalog");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    },
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page;
        this.scrollToCatalog();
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
    <!-- HERO SECTION HIỆN ĐẠI -->
    <section class="hero-library mb-5 animate-fade-up">
      <div class="hero-orb hero-orb-1"></div>
      <div class="hero-orb hero-orb-2"></div>

      <div class="position-relative text-center mx-auto" style="max-width: 780px; z-index: 2">
        <div class="hero-badge mb-3">
          <i class="fas fa-sparkles"></i>
          <span>Kho tàng {{ books.length }} tác phẩm văn học chọn lọc</span>
        </div>

        <h1 class="font-serif display-4 font-weight-bold mb-3" style="line-height: 1.2">
          Nơi Hội Tụ Tinh Hoa <span style="color: #ebd29b">Văn Chương</span> Đông – Tây
        </h1>
        <p class="lead mb-4" style="color: rgba(255, 255, 255, 0.8); font-size: 1.05rem">
          Kiệt tác nổi bật từ các nền văn hóa Việt Nam, sử thi Nga, cổ điển Trung Hoa, lãng mạn Pháp đến những bộ tiên hiệp – huyền huyễn đình đám.v.v.
        </p>

        <!-- Thanh tìm kiếm sang trọng -->
        <div class="hero-search-box mx-auto mb-3" style="max-width: 650px">
          <i class="fas fa-search text-muted mr-2"></i>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Tìm theo tên sách, tác giả, mã sách hoặc thể loại..."
            @keyup.enter="scrollToCatalog"
          />
          <button
            v-if="searchQuery"
            class="btn btn-sm text-muted border-0 bg-transparent mr-1"
            @click="searchQuery = ''"
          >
            <i class="fas fa-times-circle"></i>
          </button>
          <button class="btn btn-gold rounded-pill px-4 py-2" @click="scrollToCatalog">
            Khám phá
          </button>
        </div>

        <!-- Gợi ý từ khóa nhanh -->
        <div class="mt-2">
          <span class="small mr-1" style="color: rgba(255, 255, 255, 0.65)">Phổ biến:</span>
          <span
            v-for="kw in quickKeywords"
            :key="kw"
            class="quick-tag"
            @click="applyQuickSearch(kw)"
          >
            {{ kw }}
          </span>
        </div>
      </div>
    </section>

    <!-- KHU VỰC BỘ LỌC THỂ LOẠI & SẮP XẾP -->
    <section id="book-catalog" class="mb-4">
      <div class="d-flex flex-wrap justify-content-between align-items-end mb-3">
        <div>
          <span class="text-uppercase small font-weight-bold" style="color: #c8963e; letter-spacing: 1px">
            Danh mục tuyển chọn
          </span>
          <h2 class="font-serif font-weight-bold mb-0">Tủ Sách Thư Viện</h2>
        </div>

        <div class="d-flex flex-wrap align-items-center mt-2 mt-md-0" style="gap: 12px">
          <div class="custom-control custom-switch">
            <input id="onlyAvailableSwitch" v-model="onlyAvailable" type="checkbox" class="custom-control-input" />
            <label class="custom-control-label small font-weight-bold text-secondary" for="onlyAvailableSwitch">
              Chỉ hiện sách còn trong kho
            </label>
          </div>

          <select v-model="sortBy" class="form-control form-control-sm rounded-pill px-3 shadow-sm" style="width: auto">
            <option value="featured">Sắp xếp: Nổi bật nhất</option>
            <option value="name">Sắp xếp: Tên A → Z</option>
            <option value="newest">Sắp xếp: Xuất bản mới nhất</option>
          </select>
        </div>
      </div>

      <!-- Các nút lọc 5 thể loại -->
      <div class="genre-pills-wrapper mb-4">
        <button
          v-for="g in genres"
          :key="g.name"
          class="genre-pill"
          :class="{ active: selectedGenre === g.name }"
          @click="selectedGenre = g.name"
        >
          <i :class="g.icon"></i>
          <span>{{ g.name }}</span>
          <span class="pill-count">{{ countByGenre(g.name) }}</span>
        </button>
      </div>
    </section>

    <!-- TRẠNG THÁI ĐANG TẢI -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-warning" role="status"></div>
      <p class="mt-3 text-muted">Đang mở kho sách thư viện...</p>
    </div>

    <!-- KHÔNG TÌM THẤY KẾT QUẢ -->
    <div v-else-if="filteredBooks.length === 0" class="card border-0 shadow-sm text-center p-5 rounded-lg">
      <i class="fas fa-book-open fa-3x text-muted mb-3"></i>
      <h5 class="font-serif font-weight-bold">Không tìm thấy đầu sách phù hợp</h5>
      <p class="text-muted small">Hãy thử từ khóa khác hoặc đặt lại bộ lọc thể loại.</p>
      <div>
        <button class="btn btn-gold rounded-pill px-4" @click="resetFilters">
          <i class="fas fa-redo mr-1"></i> Xem lại toàn bộ tủ sách
        </button>
      </div>
    </div>

    <!-- LƯỚI HIỂN THỊ SÁCH 3D -->
    <div v-else class="row">
      <div
        v-for="(book, idx) in paginatedBooks"
        :key="book._id"
        class="col-lg-4 col-md-6 mb-4 animate-fade-up"
        :style="{ animationDelay: (idx % 9) * 0.05 + 's' }"
      >
        <div class="book-card">
          <!-- Khu vực bìa sách 3D -->
          <div class="book-cover-stage">
            <span v-if="book.NOIBAT" class="featured-ribbon">
              <i class="fas fa-star mr-1"></i>Nổi bật
            </span>
            <span
              class="stock-ribbon"
              :class="book.SOQUYEN > 0 ? 'badge-success' : 'badge-danger'"
            >
              {{ book.SOQUYEN > 0 ? `Còn ${book.SOQUYEN} quyển` : "Hết sách" }}
            </span>

            <router-link :to="{ name: 'book.detail', params: { id: book._id } }" class="text-decoration-none">
              <div class="book-3d" :class="getThemeClass(book.THELOAI)">
                <img v-if="book.HINHANH" :src="book.HINHANH" class="book-3d-img" :alt="book.TENSACH" />
                <template v-else>
                  <div class="book-cover-genre">{{ book.THELOAI }}</div>
                  <div class="book-cover-title">{{ book.TENSACH }}</div>
                  <div class="book-cover-author">{{ book.TACGIA }}</div>
                </template>
              </div>
            </router-link>
          </div>

          <!-- Thông tin sách -->
          <div class="p-4 d-flex flex-column flex-grow-1">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge-genre" :class="getBadgeClass(book.THELOAI)">
                {{ book.THELOAI }}
              </span>
              <small class="text-muted font-weight-bold">#{{ book.MASACH }}</small>
            </div>

            <router-link
              :to="{ name: 'book.detail', params: { id: book._id } }"
              class="text-decoration-none text-dark"
            >
              <h5 class="font-serif font-weight-bold mb-1" style="line-height: 1.35">
                {{ book.TENSACH }}
              </h5>
            </router-link>

            <p class="small text-secondary mb-2">
              <i class="fas fa-pen-fancy mr-1 text-warning"></i><strong>{{ book.TACGIA }}</strong>
              <span class="mx-1">•</span>
              <span>{{ book.MANXB }} ({{ book.NAMXUATBAN }})</span>
            </p>

            <p class="book-excerpt mb-3">
              {{ book.MOTA || "Khám phá nội dung chi tiết của tác phẩm trong trang thông tin sách." }}
            </p>

            <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
              <div>
                <div class="small text-muted" style="font-size: 0.72rem">Giá bìa tham khảo</div>
                <div class="font-weight-bold text-danger">
                  {{ Number(book.DONGIA).toLocaleString() }} đ
                </div>
              </div>
              <router-link
                :to="{ name: 'book.detail', params: { id: book._id } }"
                class="btn btn-sm btn-dark rounded-pill px-3 py-2 font-weight-bold"
              >
                Chi tiết & Mượn <i class="fas fa-arrow-right ml-1"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- PHÂN TRANG -->
    <nav v-if="totalPages > 1" class="d-flex justify-content-center mt-4 mb-5">
      <ul class="pagination">
        <li class="page-item" :class="{ disabled: currentPage === 1 }">
          <button class="page-link" @click="changePage(currentPage - 1)">
            <i class="fas fa-chevron-left"></i>
          </button>
        </li>
        <li
          v-for="p in totalPages"
          :key="p"
          class="page-item"
          :class="{ active: currentPage === p }"
        >
          <button class="page-link" @click="changePage(p)">{{ p }}</button>
        </li>
        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
          <button class="page-link" @click="changePage(currentPage + 1)">
            <i class="fas fa-chevron-right"></i>
          </button>
        </li>
      </ul>
    </nav>

    <!-- TRÍCH DẪN TRUYỀN CẢM HỨNG -->
    <section class="quote-banner text-center mt-4">
      <i class="fas fa-quote-left fa-2x mb-3" style="color: #ebd29b; opacity: 0.7"></i>
      <h4 class="font-serif font-italic mx-auto mb-3" style="max-width: 720px; line-height: 1.6">
        “Một cuốn sách thực sự hay nên đọc trong tuổi trẻ, rồi đọc lại khi đã trưởng thành, và một lần nữa lúc tuổi già — giống như một tòa nhà đẹp nên được chiêm ngưỡng trong ánh bình minh, nắng trưa và ánh trăng.”
      </h4>
      <div class="small font-weight-bold text-uppercase" style="color: #ebd29b; letter-spacing: 1.5px">
        — Robertson Davies —
      </div>
    </section>
  </div>
</template>
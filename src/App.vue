<script>
import AppHeader from "@/components/AppHeader.vue";

export default {
  components: { AppHeader },
  data() {
    return {
      toasts: [],
    };
  },
  mounted() {
    window.addEventListener("show-toast", this.addToast);
  },
  beforeUnmount() {
    window.removeEventListener("show-toast", this.addToast);
  },
  methods: {
    addToast(event) {
      const id = Date.now() + Math.random();
      const { type = "info", title = "Thông báo", message = "" } = event.detail || {};
      this.toasts.push({ id, type, title, message });
      setTimeout(() => {
        this.toasts = this.toasts.filter((t) => t.id !== id);
      }, 3600);
    },
    removeToast(id) {
      this.toasts = this.toasts.filter((t) => t.id !== id);
    },
  },
};
</script>

<template>
  <div id="app" class="min-vh-100 d-flex flex-column">
    <AppHeader />

    <main class="container py-4 flex-grow-1">
      <router-view v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- Hệ thống Toast Notification hiện đại -->
    <div class="toast-container-custom">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast-item"
        :class="'toast-' + toast.type"
      >
        <i
          class="fas mt-1"
          :class="{
            'fa-check-circle text-success': toast.type === 'success',
            'fa-exclamation-circle text-danger': toast.type === 'error',
            'fa-exclamation-triangle text-warning': toast.type === 'warning',
            'fa-info-circle text-info': toast.type === 'info',
          }"
        ></i>
        <div class="flex-grow-1">
          <div class="font-weight-bold small">{{ toast.title }}</div>
          <div class="small text-light" style="opacity: 0.88">{{ toast.message }}</div>
        </div>
        <button
          class="btn btn-sm text-light p-0 border-0 bg-transparent"
          @click="removeToast(toast.id)"
        >
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>

    <!-- Footer chuẩn thư viện -->
    <footer class="library-footer pt-5 pb-4 mt-5">
      <div class="container">
        <div class="row">
          <div class="col-md-5 mb-4">
            <h5 class="font-serif text-white font-weight-bold mb-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
                class="mr-1"
                style="vertical-align: -3px"
              >
                <path d="M12 1.2L12.8 3.2H11.2L12 1.2Z" />
                <path d="M12 3C10.8 5.2 9 6.3 6.6 6.2L7.6 7.5H16.4L17.4 6.2C15 6.3 13.2 5.2 12 3Z" />
                <rect x="9.5" y="7.9" width="5" height="2" rx="0.3" />
                <path d="M8.6 10.1H15.4C16.7 11.3 18.2 11.7 19.8 11.3L18.8 12.8H5.2L4.2 11.3C5.8 11.7 7.3 11.3 8.6 10.1Z" />
                <rect x="8" y="13.2" width="8" height="2.3" rx="0.3" />
                <path d="M7.2 15.7H16.8C18.3 17 20 17.4 21.8 17L20.7 18.5H3.3L2.2 17C4 17.4 5.7 17 7.2 15.7Z" />
                <path d="M6.2 18.9H17.8V21.5H13.8V19.9H10.2V21.5H6.2V18.9Z" />
                <rect x="4.5" y="21.5" width="15" height="1.3" rx="0.4" />
              </svg>THIÊN CƠ CÁC
            </h5>
            <p class="small mb-2" style="line-height: 1.7">
              Không gian lưu giữ tinh hoa văn học của nhân loại kinh điển đến từ Việt Nam, Nga, Pháp, Trung Quốc cổ điển và những bộ truyện mạng đặc sắc,v.v. Hỗ trợ tra cứu và đăng ký mượn sách trực tuyến nhanh chóng.
            </p>
          </div>
          <div class="col-md-3 mb-4">
            <h6 class="text-warning font-weight-bold text-uppercase small mb-3">Khám phá nhanh</h6>
            <ul class="list-unstyled small">
              <li class="mb-2"><router-link to="/" class="text-light">Trang chủ & Kho sách</router-link></li>
              <li class="mb-2"><router-link to="/my-borrows" class="text-light">Lịch sử mượn sách</router-link></li>
              <li class="mb-2"><router-link to="/login" class="text-light">Đăng nhập hệ thống</router-link></li>
              <li class="mb-2"><router-link to="/contact" class="text-light">Liên hệ & Bản đồ cửa hàng</router-link></li>
            </ul>
          </div>
          <div class="col-md-4 mb-4">
            <h6 class="text-warning font-weight-bold text-uppercase small mb-3">Thông tin liên hệ</h6>
            <p class="small mb-1"><i class="fas fa-map-marker-alt text-warning mr-2"></i>Khu II, Đường 3/2, Xuân Khánh, Ninh Kiều, Cần Thơ</p>
            <p class="small mb-1"><i class="fas fa-clock text-warning mr-2"></i>Giờ phục vụ: 07:30 – 20:30 (Thứ 2 – Thứ 7)</p>
            <p class="small mb-0"><i class="fas fa-graduation-cap text-warning mr-2"></i>Thiên cơ bất khả lộ</p>
          </div>
        </div>
        <hr style="border-color: rgba(255, 255, 255, 0.1)" />
        <div class="text-center small" style="opacity: 0.7">
          © 2026 Thiên Cơ Các — Thực hiện bởi Thiên Cơ Các Chủ
        </div>
      </div>
    </footer>
  </div>
</template>
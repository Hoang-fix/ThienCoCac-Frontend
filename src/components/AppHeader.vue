<script>
export default {
  data() {
    return {
      auth: null,
    };
  },
  mounted() {
    this.loadUser();
    window.addEventListener("auth-changed", this.loadUser);
  },
  beforeUnmount() {
    window.removeEventListener("auth-changed", this.loadUser);
  },
  methods: {
    loadUser() {
      const saved = localStorage.getItem("library_user");
      this.auth = saved ? JSON.parse(saved) : null;
    },
    logout() {
      localStorage.removeItem("library_user");
      this.auth = null;
      window.dispatchEvent(
        new CustomEvent("show-toast", {
          detail: { type: "info", title: "Đã đăng xuất", message: "Hẹn gặp lại bạn tại Thiên Cơ Các!" },
        })
      );
      this.$router.push("/login");
    },
  },
};
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark library-navbar sticky-top py-2">
    <div class="container">
      <router-link to="/" class="navbar-brand d-flex align-items-center font-weight-bold">
        <span class="brand-emblem mr-2" title="Thiên Cơ Các">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="currentColor"
            aria-hidden="true"
          >
            <!-- Đỉnh tháp -->
            <path d="M12 1.2L12.8 3.2H11.2L12 1.2Z" />
            <!-- Mái tầng 3 (trên cùng) -->
            <path d="M12 3C10.8 5.2 9 6.3 6.6 6.2L7.6 7.5H16.4L17.4 6.2C15 6.3 13.2 5.2 12 3Z" />
            <!-- Thân tầng 3 -->
            <rect x="9.5" y="7.9" width="5" height="2" rx="0.3" />
            <!-- Mái tầng 2 -->
            <path d="M8.6 10.1H15.4C16.7 11.3 18.2 11.7 19.8 11.3L18.8 12.8H5.2L4.2 11.3C5.8 11.7 7.3 11.3 8.6 10.1Z" />
            <!-- Thân tầng 2 -->
            <rect x="8" y="13.2" width="8" height="2.3" rx="0.3" />
            <!-- Mái tầng 1 -->
            <path d="M7.2 15.7H16.8C18.3 17 20 17.4 21.8 17L20.7 18.5H3.3L2.2 17C4 17.4 5.7 17 7.2 15.7Z" />
            <!-- Tầng trệt có cổng vòm ở giữa & bậc thềm -->
            <path d="M6.2 18.9H17.8V21.5H13.8V19.9H10.2V21.5H6.2V18.9Z" />
            <rect x="4.5" y="21.5" width="15" height="1.3" rx="0.4" />
          </svg>
        </span>
        <span>Thiên Cơ <span style="color: #ebd29b">Các</span></span>
      </router-link>

      <div class="navbar-nav mr-auto ml-lg-3">
        <router-link to="/" class="nav-link">
          <i class="fas fa-compass mr-1"></i> Kho sách
        </router-link>
        <router-link to="/contact" class="nav-link">
          <i class="fas fa-map-marked-alt mr-1"></i> Liên hệ & Bản đồ
        </router-link>
        <router-link v-if="auth && auth.role === 'reader'" to="/my-borrows" class="nav-link">
          <i class="fas fa-book-reader mr-1"></i> Tủ sách đã mượn
        </router-link>
        <router-link v-if="auth && auth.role === 'admin'" to="/admin" class="nav-link text-warning font-weight-bold">
          <i class="fas fa-crown mr-1"></i> Quản trị Thư viện
        </router-link>
      </div>

      <div class="navbar-nav ml-auto align-items-center">
        <template v-if="auth">
          <div class="d-flex align-items-center mr-3">
            <span
              class="rounded-circle d-inline-flex align-items-center justify-content-center mr-2 font-weight-bold"
              style="width: 32px; height: 32px; background: rgba(200, 150, 62, 0.22); color: #ebd29b; font-size: 0.82rem"
            >
              {{ (auth.role === "admin" ? auth.user.HoTenNV : auth.user.TEN).charAt(0).toUpperCase() }}
            </span>
            <span class="text-light small">
              {{ auth.role === "admin" ? auth.user.HoTenNV : auth.user.HOLOT + " " + auth.user.TEN }}
            </span>
          </div>
          <button class="btn btn-sm btn-outline-light rounded-pill px-3" @click="logout">
            <i class="fas fa-sign-out-alt mr-1"></i> Đăng xuất
          </button>
        </template>
        <template v-else>
          <router-link to="/login" class="btn btn-sm btn-outline-light rounded-pill px-3 mr-2">
            Đăng nhập
          </router-link>
          <router-link to="/register" class="btn btn-sm btn-gold rounded-pill px-3">
            <i class="fas fa-user-plus mr-1"></i> Đăng ký Độc giả
          </router-link>
        </template>
      </div>
    </div>
  </nav>
</template>
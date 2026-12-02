<script>
import LibraryService from "@/services/library.service";
import { clearAllFormErrors } from "@/utils/customValidation";

export default {
  data() {
    return {
      role: "reader",
      username: "",
      password: "",
      showPassword: false,
      submitting: false,
      errorMsg: "",
    };
  },
  methods: {
    switchRole(newRole) {
      this.role = newRole;
      this.errorMsg = "";
      clearAllFormErrors(this.$el);
    },
    async handleLogin() {
      this.errorMsg = "";
      this.submitting = true;
      try {
        const res = await LibraryService.login({
          username: this.username.trim(),
          password: this.password,
          role: this.role,
        });
        localStorage.setItem("library_user", JSON.stringify(res));
        window.dispatchEvent(new Event("auth-changed"));
        window.dispatchEvent(
          new CustomEvent("show-toast", {
            detail: {
              type: "success",
              title: "Đăng nhập thành công!",
              message:
                res.role === "admin"
                  ? `Chào mừng ${res.user.HoTenNV} quay trở lại bảng điều hành.`
                  : `Chào mừng ${res.user.HOLOT} ${res.user.TEN} đến với Thiên Cơ Các!`,
            },
          })
        );
        if (res.role === "admin") {
          this.$router.push("/admin");
        } else {
          this.$router.push("/");
        }
      } catch (err) {
        this.errorMsg = err.response?.data?.message || "Đăng nhập thất bại! Vui lòng kiểm tra lại.";
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<template>
  <div class="row justify-content-center my-4 animate-fade-up">
    <div class="col-lg-5 col-md-7">
      <div class="auth-card">
        <div class="auth-card-header">
          <div class="small text-uppercase font-weight-bold mb-1" style="color: #ebd29b; letter-spacing: 1px">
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
            </svg> Thiên Cơ Các
          </div>
          <h3 class="font-serif font-weight-bold mb-0">ĐĂNG NHẬP HỆ THỐNG</h3>
        </div>

        <div class="p-4 p-md-5">
          <!-- Chọn vai trò gọn gàng trên 1 hàng -->
          <div class="mode-switch-bar mb-4">
            <button
              type="button"
              class="mode-switch-btn"
              :class="{ active: role === 'reader' }"
              @click="switchRole('reader')"
            >
              <i class="fas fa-user mr-1"></i> Độc Giả
            </button>
            <button
              type="button"
              class="mode-switch-btn"
              :class="{ active: role === 'admin' }"
              @click="switchRole('admin')"
            >
              <i class="fas fa-user-shield mr-1"></i> Nhân Viên / Admin
            </button>
          </div>

          <div v-if="errorMsg" class="alert alert-danger rounded-lg small d-flex align-items-center">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            <span>{{ errorMsg }}</span>
          </div>

          <form @submit.prevent="handleLogin">
            <div class="form-group">
              <label class="small font-weight-bold text-dark">
                {{ role === "admin" ? "Mã số nhân viên (MSNV)" : "Số điện thoại (hoặc Mã Độc Giả)" }}
              </label>
              <input
                v-model="username"
                type="text"
                class="form-control"
                :placeholder="role === 'admin' ? 'Nhập mã nhân viên (VD: admin)' : 'Nhập số điện thoại hoặc mã độc giả...'"
                required
              />
            </div>

            <div class="form-group">
              <label class="small font-weight-bold text-dark">Mật khẩu</label>
              <div class="input-group">
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  class="form-control"
                  :placeholder="role === 'admin' ? 'Nhập mật khẩu quản trị...' : 'Nhập mật khẩu của bạn...'"
                  required
                />
                <div class="input-group-append">
                  <button
                    type="button"
                    class="btn btn-outline-secondary"
                    tabindex="-1"
                    @click="showPassword = !showPassword"
                  >
                    <i class="fas" :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"></i>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              class="btn btn-gold btn-block btn-lg rounded-pill shadow-sm mt-4"
              :disabled="submitting"
            >
              <i class="fas fa-sign-in-alt mr-2"></i>
              {{ submitting ? "Đang xác thực..." : "Đăng Nhập" }}
            </button>
          </form>

          <div v-if="role === 'reader'" class="text-center small text-muted mt-4">
            Chưa có tài khoản?
            <router-link to="/register" class="font-weight-bold text-primary">Đăng ký Độc giả mới</router-link>
          </div>
          <div v-else class="alert alert-light border small mt-4 mb-0 text-center">
            <strong>Tài khoản Admin mặc định:</strong>
            MSNV: <code>admin</code> | Mật khẩu: <code>123456</code>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
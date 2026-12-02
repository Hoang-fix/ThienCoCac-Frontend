<script>
import LibraryService from "@/services/library.service";

export default {
  data() {
    return {
      form: {
        HOLOT: "",
        TEN: "",
        NGAYSINH: "",
        PHAI: "Nam",
        DIACHI: "",
        DIENTHOAI: "",
        PASSWORD: "",
      },
      showPassword: false,
      submitting: false,
      errorMsg: "",
    };
  },
  methods: {
    notify(type, title, message) {
      window.dispatchEvent(new CustomEvent("show-toast", { detail: { type, title, message } }));
    },
    async handleRegister() {
      this.errorMsg = "";
      this.submitting = true;
      try {
        await LibraryService.register(this.form);
        this.notify(
          "success",
          "Đăng ký thành công!",
          "Thẻ độc giả Thiên Cơ Các đã được kích hoạt (100 ngày mượn miễn phí/năm)."
        );
        this.$router.push("/login");
      } catch (err) {
        this.errorMsg = err.response?.data?.message || "Đăng ký thất bại! Vui lòng kiểm tra lại thông tin.";
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<template>
  <div class="row justify-content-center my-3 animate-fade-up">
    <div class="col-lg-7 col-md-9">
      <div class="auth-card">
        <div class="auth-card-header">
          <div class="small text-uppercase font-weight-bold mb-1" style="color: #ebd29b; letter-spacing: 1px">
            <i class="fas fa-id-card mr-1"></i> Thành Viên Thiên Cơ Các
          </div>
          <h3 class="font-serif font-weight-bold mb-1">ĐĂNG KÝ THẺ ĐỘC GIẢ</h3>
          <p class="small mb-0 text-light" style="opacity: 0.8">
            Sở hữu ngay 100 ngày mượn sách miễn phí mỗi năm cùng ưu đãi thuê sách linh hoạt
          </p>
        </div>

        <div class="p-4 p-md-5">
          <div v-if="errorMsg" class="alert alert-danger rounded-lg small d-flex align-items-center">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            <span>{{ errorMsg }}</span>
          </div>

          <form @submit.prevent="handleRegister">
            <div class="form-row align-items-start">
              <div class="form-group col-md-7">
                <label class="small font-weight-bold text-dark">Họ lót (*)</label>
                <input
                  v-model.trim="form.HOLOT"
                  type="text"
                  class="form-control"
                  placeholder="VD: Thạch"
                  required
                />
              </div>
              <div class="form-group col-md-5">
                <label class="small font-weight-bold text-dark">Tên (*)</label>
                <input
                  v-model.trim="form.TEN"
                  type="text"
                  class="form-control"
                  placeholder="VD: Hạo"
                  required
                />
              </div>
            </div>

            <div class="form-row align-items-start">
              <div class="form-group col-md-6">
                <label class="small font-weight-bold text-dark">Ngày sinh (*)</label>
                <input v-model="form.NGAYSINH" type="date" class="form-control" required />
              </div>
              <div class="form-group col-md-6">
                <label class="small font-weight-bold text-dark">Giới Tính</label>
                <select v-model="form.PHAI" class="form-control">
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="small font-weight-bold text-dark">Địa chỉ (*)</label>
              <input
                v-model.trim="form.DIACHI"
                type="text"
                class="form-control"
                placeholder="Nhập địa chỉ liên hệ..."
                required
              />
            </div>

            <!-- Hai cột Số điện thoại và Mật khẩu thẳng hàng tuyệt đối -->
            <div class="form-row align-items-start">
              <div class="form-group col-md-6">
                <label class="small font-weight-bold text-dark text-nowrap">Số điện thoại (*)</label>
                <input
                  v-model.trim="form.DIENTHOAI"
                  type="tel"
                  class="form-control"
                  placeholder="09xxxxxxxx"
                  pattern="[0-9]{9,11}"
                  data-error-msg="Số điện thoại cần gồm 9 đến 11 chữ số."
                  required
                />
              </div>
              <div class="form-group col-md-6">
                <label class="small font-weight-bold text-dark text-nowrap">Mật khẩu (*)</label>
                <div class="input-group">
                  <input
                    v-model="form.PASSWORD"
                    :type="showPassword ? 'text' : 'password'"
                    class="form-control"
                    placeholder="Tối thiểu 6 ký tự..."
                    minlength="6"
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
            </div>

            <button
              type="submit"
              class="btn btn-gold btn-block btn-lg rounded-pill shadow-sm mt-3"
              :disabled="submitting"
            >
              <i class="fas fa-user-check mr-2"></i>
              {{ submitting ? "Đang xử lý..." : "Hoàn Tất Đăng Ký" }}
            </button>
          </form>

          <div class="text-center small text-muted mt-4">
            Đã có tài khoản?
            <router-link to="/login" class="font-weight-bold text-primary">Đăng nhập ngay</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
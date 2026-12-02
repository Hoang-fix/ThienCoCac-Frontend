<script>
export default {
  data() {
    return {
      // Em có thể đổi địa chỉ này thành bất kỳ địa chỉ nào em muốn, bản đồ sẽ tự động cập nhật theo
      storeInfo: {
        name: "Thư Viện Thiên Cơ Các",
        address: "Khu II, Đường 3/2, Xuân Khánh, Ninh Kiều, Cần Thơ",
        mapQuery: "Đại học Cần Thơ, Đường 3/2, Xuân Khánh, Ninh Kiều, Cần Thơ",
        phone: "0912 345 678",
        email: "thiencocac.library@gmail.com",
        hours: "07:30 – 20:30 (Thứ 2 – Thứ 7)",
      },
      feedback: {
        name: "",
        phone: "",
        message: "",
      },
    };
  },
  computed: {
    mapEmbedUrl() {
      return `https://maps.google.com/maps?q=${encodeURIComponent(
        this.storeInfo.mapQuery
      )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
    },
    googleMapsDirectionUrl() {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        this.storeInfo.mapQuery
      )}`;
    },
  },
  methods: {
    sendFeedback() {
      window.dispatchEvent(
        new CustomEvent("show-toast", {
          detail: {
            type: "success",
            title: "Đã gửi lời nhắn!",
            message: `Cảm ơn ${this.feedback.name}. Thiên Cơ Các sẽ phản hồi bạn sớm nhất!`,
          },
        })
      );
      this.feedback = { name: "", phone: "", message: "" };
    },
  },
};
</script>

<template>
  <div class="animate-fade-up">
    <!-- Banner tiêu đề -->
    <div class="admin-hero-bar mb-4 d-flex flex-wrap justify-content-between align-items-center">
      <div>
        <div class="small text-uppercase font-weight-bold mb-1" style="color: #ebd29b; letter-spacing: 1px">
          <i class="fas fa-map-marked-alt mr-1"></i> Vị trí & Kết nối
        </div>
        <h2 class="font-serif font-weight-bold mb-1">Ghé Thăm Thiên Cơ Các</h2>
        <p class="small mb-0 text-light" style="opacity: 0.82">
          Độc giả đến nhận và trả sách trực tiếp tại quầy thư viện theo địa chỉ trên bản đồ bên dưới.
        </p>
      </div>
      <div class="mt-3 mt-md-0">
        <a
          :href="googleMapsDirectionUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-gold rounded-pill px-4 py-2 shadow-sm"
        >
          <i class="fas fa-directions mr-2"></i>Mở Chỉ Đường Google Maps
        </a>
      </div>
    </div>

    <div class="row">
      <!-- Cột trái: Thông tin liên hệ & Form góp ý -->
      <div class="col-lg-5 mb-4">
        <div class="admin-panel-card mb-4">
          <h5 class="font-serif font-weight-bold mb-3 pb-2 border-bottom">
            <i class="fas fa-landmark text-warning mr-2"></i>Thông Tin Thư Viện
          </h5>

          <div class="d-flex align-items-start mb-3">
            <span
              class="rounded-circle d-inline-flex align-items-center justify-content-center mr-3 flex-shrink-0"
              style="width: 38px; height: 38px; background: #f8f1e1; color: #c8963e"
            >
              <i class="fas fa-map-marker-alt"></i>
            </span>
            <div>
              <div class="small text-muted font-weight-bold">Địa chỉ nhận & trả sách</div>
              <div class="font-weight-bold text-dark">{{ storeInfo.address }}</div>
            </div>
          </div>

          <div class="d-flex align-items-start mb-3">
            <span
              class="rounded-circle d-inline-flex align-items-center justify-content-center mr-3 flex-shrink-0"
              style="width: 38px; height: 38px; background: #e8f5e9; color: #198754"
            >
              <i class="fas fa-clock"></i>
            </span>
            <div>
              <div class="small text-muted font-weight-bold">Giờ phục vụ</div>
              <div class="font-weight-bold text-dark">{{ storeInfo.hours }}</div>
            </div>
          </div>

          <div class="d-flex align-items-start mb-3">
            <span
              class="rounded-circle d-inline-flex align-items-center justify-content-center mr-3 flex-shrink-0"
              style="width: 38px; height: 38px; background: #e7f1ff; color: #0d6efd"
            >
              <i class="fas fa-phone-alt"></i>
            </span>
            <div>
              <div class="small text-muted font-weight-bold">Hotline hỗ trợ</div>
              <div class="font-weight-bold text-dark">{{ storeInfo.phone }}</div>
            </div>
          </div>

          <div class="d-flex align-items-start">
            <span
              class="rounded-circle d-inline-flex align-items-center justify-content-center mr-3 flex-shrink-0"
              style="width: 38px; height: 38px; background: #f3e8ff; color: #6f42c1"
            >
              <i class="fas fa-envelope"></i>
            </span>
            <div>
              <div class="small text-muted font-weight-bold">Email liên hệ</div>
              <div class="font-weight-bold text-dark">{{ storeInfo.email }}</div>
            </div>
          </div>
        </div>

        <!-- Form gửi lời nhắn nhanh -->
        <div class="admin-panel-card">
          <h5 class="font-serif font-weight-bold mb-3 pb-2 border-bottom">
            <i class="fas fa-paper-plane text-warning mr-2"></i>Gửi Yêu Cầu / Đề Xuất Sách
          </h5>
          <form @submit.prevent="sendFeedback">
            <div class="form-group">
              <label class="small font-weight-bold">Họ và tên (*)</label>
              <input
                v-model="feedback.name"
                type="text"
                class="form-control"
                placeholder="Nhập tên của bạn..."
                required
              />
            </div>
            <div class="form-group">
              <label class="small font-weight-bold">Số điện thoại (*)</label>
              <input
                v-model="feedback.phone"
                type="tel"
                class="form-control"
                placeholder="09xxxxxxxx"
                required
              />
            </div>
            <div class="form-group">
              <label class="small font-weight-bold">Nội dung (*)</label>
              <textarea
                v-model="feedback.message"
                rows="3"
                class="form-control"
                placeholder="Bạn muốn đề xuất bổ sung đầu sách nào hoặc cần hỗ trợ mượn sách?"
                required
              ></textarea>
            </div>
            <button type="submit" class="btn btn-dark btn-block rounded-pill font-weight-bold">
              <i class="fas fa-paper-plane mr-1"></i> Gửi cho Thiên Cơ Các
            </button>
          </form>
        </div>
      </div>

      <!-- Cột phải: Bản đồ Google Maps tương tác -->
      <div class="col-lg-7 mb-4">
        <div class="admin-panel-card h-100 d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="font-serif font-weight-bold mb-0">
              <i class="fas fa-map-pin text-danger mr-2"></i>Bản Đồ Vị Trí Cửa Hàng
            </h5>
            <span class="badge badge-light border text-secondary px-2 py-1">
              Google Maps Trực Tuyến
            </span>
          </div>

          <div
            class="flex-grow-1 rounded overflow-hidden border shadow-sm"
            style="min-height: 480px"
          >
            <iframe
              :src="mapEmbedUrl"
              width="100%"
              height="100%"
              style="border: 0; min-height: 480px"
              allowfullscreen=""
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              title="Bản đồ Thiên Cơ Các"
            ></iframe>
          </div>

          <div class="small text-muted mt-3 d-flex justify-content-between align-items-center flex-wrap">
            <span>
              <i class="fas fa-info-circle text-warning mr-1"></i>
              Bạn có thể phóng to, thu nhỏ hoặc kéo trực tiếp trên bản đồ.
            </span>
            <a
              :href="googleMapsDirectionUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="font-weight-bold text-primary"
            >
              Xem bản đồ lớn hơn ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
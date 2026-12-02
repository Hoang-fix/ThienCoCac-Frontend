<script>
import LibraryService from "@/services/library.service";

export default {
  data() {
    return {
      borrows: [],
      quota: null,
      user: null,
      loading: true,
    };
  },
  computed: {
    totalRentalAndLateFees() {
      return this.borrows.reduce((sum, b) => sum + (Number(b.TONGTIEN) || 0), 0);
    },
  },
  async mounted() {
    const saved = localStorage.getItem("library_user");
    if (!saved) {
      this.$router.push("/login");
      return;
    }
    this.user = JSON.parse(saved).user;
    try {
      const [borrows, quota] = await Promise.all([
        LibraryService.getBorrows(this.user.MADOCGIA),
        LibraryService.getReaderQuota(this.user.MADOCGIA),
      ]);
      this.borrows = borrows;
      this.quota = quota;
    } catch (err) {
      console.error(err);
    } finally {
      this.loading = false;
    }
  },
};
</script>

<template>
  <div class="animate-fade-up">
    <!-- Banner Hạn mức 100 ngày/năm -->
    <div v-if="quota" class="quota-banner mb-4">
      <div class="row align-items-center">
        <div class="col-md-7 mb-3 mb-md-0">
          <div class="small text-uppercase font-weight-bold mb-1" style="color: #ebd29b; letter-spacing: 1px">
            <i class="fas fa-id-card mr-1"></i> Thẻ Độc Giả: {{ user.MADOCGIA }}
          </div>
          <h3 class="font-serif font-weight-bold mb-2">Tủ Sách Mượn & Thuê Của Tôi</h3>
          <div class="small mb-2">
            Hạn mức mượn miễn phí năm {{ quota.year }}:
            <strong class="text-warning">{{ quota.usedDays }} / {{ quota.totalLimit }} ngày đã dùng</strong>
            — Còn lại <strong class="text-success">{{ quota.remainingDays }} ngày</strong>
          </div>
          <div class="progress" style="height: 10px; border-radius: 999px; background: rgba(255,255,255,0.16)">
            <div
              class="progress-bar bg-warning"
              :style="{ width: Math.min(100, (quota.usedDays / quota.totalLimit) * 100) + '%' }"
            ></div>
          </div>
        </div>
        <div class="col-md-5 text-md-right">
          <div class="small" style="opacity: 0.78">Tổng phí thuê & trễ hạn</div>
          <div class="font-serif h3 font-weight-bold text-warning mb-2">
            {{ totalRentalAndLateFees.toLocaleString() }} đ
          </div>
          <router-link to="/" class="btn btn-sm btn-gold rounded-pill px-3">
            <i class="fas fa-plus mr-1"></i> Mượn / Thuê thêm sách
          </router-link>
        </div>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-warning"></div>
    </div>

    <div v-else-if="borrows.length === 0" class="admin-panel-card text-center py-5">
      <i class="fas fa-book-open fa-3x text-muted mb-3"></i>
      <h5 class="font-serif font-weight-bold">Tủ sách của bạn đang trống</h5>
      <p class="small text-muted">Mỗi năm bạn có 100 ngày mượn sách hoàn toàn miễn phí tại Thiên Cơ Các.</p>
      <router-link to="/" class="btn btn-gold rounded-pill px-4">Khám phá kho sách ngay</router-link>
    </div>

    <div v-else class="row">
      <div v-for="item in borrows" :key="item._id" class="col-md-6 mb-3">
        <div class="admin-panel-card h-100 p-3">
          <div class="d-flex align-items-start">
            <img
              v-if="item.HINHANH"
              :src="item.HINHANH"
              class="rounded mr-3 shadow-sm flex-shrink-0"
              style="width: 82px; height: 118px; object-fit: cover"
            />
            <div
              v-else
              class="book-3d theme-ru mr-3 flex-shrink-0"
              style="width: 82px; height: 118px; padding: 8px 6px 8px 12px"
            >
              <div class="book-cover-title" style="font-size: 0.68rem">{{ item.TENSACH }}</div>
            </div>

            <div class="flex-grow-1" style="min-width: 0">
              <div class="d-flex flex-wrap justify-content-between align-items-center mb-1" style="gap: 4px">
                <span
                  class="badge badge-pill px-2 py-1"
                  :class="item.LOAIGIAODICH === 'Thuê sách' ? 'badge-primary' : 'badge-info'"
                >
                  <i class="fas mr-1" :class="item.LOAIGIAODICH === 'Thuê sách' ? 'fa-coins' : 'fa-book-reader'"></i>
                  {{ item.LOAIGIAODICH }} ({{ item.SONGAY }} ngày)
                </span>
                <span
                  class="badge badge-pill px-2 py-1"
                  :class="{
                    'badge-success': item.TRANGTHAI === 'Đã trả',
                    'badge-danger': item.TRANGTHAI !== 'Đã trả' && item.SONGAYTRE > 0,
                    'badge-warning': item.TRANGTHAI !== 'Đã trả' && item.SONGAYTRE === 0,
                  }"
                >
                  {{
                    item.TRANGTHAI === "Đã trả"
                      ? "Đã trả"
                      : item.SONGAYTRE > 0
                      ? `Quá hạn ${item.SONGAYTRE} ngày`
                      : "Đang giữ sách"
                  }}
                </span>
              </div>

              <h6 class="font-serif font-weight-bold text-dark mb-1">{{ item.TENSACH }}</h6>
              <div class="small text-muted mb-1">
                Ngày nhận: <strong>{{ item.NGAYMUON }}</strong> → Hẹn trả: <strong>{{ item.NGAYTRA }}</strong>
              </div>
              <div v-if="item.NGAYTHUCTRA" class="small text-success mb-1">
                <i class="fas fa-check-circle mr-1"></i>Đã trả thực tế ngày: <strong>{{ item.NGAYTHUCTRA }}</strong>
              </div>

              <div class="mt-2 pt-2 border-top d-flex flex-wrap justify-content-between small">
                <span>
                  Phí thuê: <strong>{{ Number(item.PHITHUE || 0).toLocaleString() }}đ</strong>
                </span>
                <span :class="item.PHIPHAT > 0 ? 'text-danger font-weight-bold' : 'text-muted'">
                  Phí trễ: {{ Number(item.PHIPHAT || 0).toLocaleString() }}đ
                </span>
                <span class="font-weight-bold text-dark">
                  Tổng: <span class="text-danger">{{ Number(item.TONGTIEN || 0).toLocaleString() }}đ</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
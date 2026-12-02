import { createWebHistory, createRouter } from "vue-router";
import HomeView from "@/views/HomeView.vue";
import BookDetailView from "@/views/BookDetailView.vue";
import MyBorrowsView from "@/views/MyBorrowsView.vue";
import LoginView from "@/views/LoginView.vue";
import RegisterView from "@/views/RegisterView.vue";
import AdminDashboard from "@/views/AdminDashboard.vue";
import ContactView from "@/views/ContactView.vue";

const routes = [
  { path: "/", name: "home", component: HomeView },
  { path: "/books/:id", name: "book.detail", component: BookDetailView, props: true },
  { path: "/my-borrows", name: "my.borrows", component: MyBorrowsView },
  { path: "/contact", name: "contact", component: ContactView },
  { path: "/login", name: "login", component: LoginView },
  { path: "/register", name: "register", component: RegisterView },
  { path: "/admin", name: "admin", component: AdminDashboard },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
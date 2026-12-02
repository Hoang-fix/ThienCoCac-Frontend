import createApiClient from "./api.service";

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || "/api";

class LibraryService {
  constructor(baseUrl = DEFAULT_API_URL) {
    this.api = createApiClient(baseUrl);
  }
 

  // Auth
  async login(data) {
    return (await this.api.post("/auth/login", data)).data;
  }
  async register(data) {
    return (await this.api.post("/auth/register", data)).data;
  }

  // Books
  async getBooks(q = "", theloai = "") {
    const params = new URLSearchParams();
    if (q) params.append("q", q);
    if (theloai && theloai !== "Tất cả") params.append("theloai", theloai);
    const queryStr = params.toString();
    return (await this.api.get(`/books${queryStr ? "?" + queryStr : ""}`)).data;
  }
  async getBook(id) {
    return (await this.api.get(`/books/${id}`)).data;
  }
  async createBook(data) {
    return (await this.api.post("/books", data)).data;
  }
  async updateBook(id, data) {
    return (await this.api.put(`/books/${id}`, data)).data;
  }
  async deleteBook(id) {
    return (await this.api.delete(`/books/${id}`)).data;
  }

  // Publishers
  async getPublishers() {
    return (await this.api.get("/publishers")).data;
  }
  async createPublisher(data) {
    return (await this.api.post("/publishers", data)).data;
  }
  async updatePublisher(id, data) {
    return (await this.api.put(`/publishers/${id}`, data)).data;
  }
  async deletePublisher(id) {
    return (await this.api.delete(`/publishers/${id}`)).data;
  }

  // Genres (Thể loại)
  async getGenres() {
    return (await this.api.get("/genres")).data;
  }
  async createGenre(data) {
    return (await this.api.post("/genres", data)).data;
  }
  async updateGenre(id, data) {
    return (await this.api.put(`/genres/${id}`, data)).data;
  }
  async deleteGenre(id) {
    return (await this.api.delete(`/genres/${id}`)).data;
  }

  // Readers & Staff
  async getReaders() {
    return (await this.api.get("/readers")).data;
  }
  async updateReader(id, data) {
    return (await this.api.put(`/readers/${id}`, data)).data;
  }
  async deleteReader(id) {
    return (await this.api.delete(`/readers/${id}`)).data;
  }
  async getReaderQuota(madocgia) {
    return (await this.api.get(`/readers/${encodeURIComponent(madocgia)}/quota`)).data;
  }
  async getStaff() {
    return (await this.api.get("/staff")).data;
  }
  async createStaff(data) {
    return (await this.api.post("/staff", data)).data;
  }
  async updateStaff(id, data) {
    return (await this.api.put(`/staff/${id}`, data)).data;
  }
  async deleteStaff(id) {
    return (await this.api.delete(`/staff/${id}`)).data;
  }

  // Borrows
  async getBorrows(madocgia = "") {
    return (await this.api.get(`/borrows?madocgia=${encodeURIComponent(madocgia)}`)).data;
  }
  async createBorrow(data) {
    return (await this.api.post("/borrows", data)).data;
  }
  async updateBorrowStatus(id, TRANGTHAI, NGAYTHUCTRA = null) {
    return (await this.api.put(`/borrows/${id}`, { TRANGTHAI, NGAYTHUCTRA })).data;
  }
  async deleteBorrow(id) {
    return (await this.api.delete(`/borrows/${id}`)).data;
  }
}

export default new LibraryService();
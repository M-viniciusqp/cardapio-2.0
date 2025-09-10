// API Configuration and Helper Functions
const API_BASE_URL = "http://localhost:3000"

class RestaurantAPI {
  constructor() {
    this.baseURL = API_BASE_URL
  }

  // Generic API request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error("API Request failed:", error)
      throw error
    }
  }

  // Products API methods
  async getProducts() {
    return this.request("/products")
  }

  async getActiveProducts() {
    return this.request("/products?status=active")
  }

  async getProduct(id) {
    return this.request(`/products/${id}`)
  }

  async createProduct(productData) {
    const now = new Date().toISOString()
    const product = {
      ...productData,
      createdAt: now,
      updatedAt: now,
    }

    return this.request("/products", {
      method: "POST",
      body: JSON.stringify(product),
    })
  }

  async updateProduct(id, productData) {
    const updatedProduct = {
      ...productData,
      updatedAt: new Date().toISOString(),
    }

    return this.request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(updatedProduct),
    })
  }

  async deleteProduct(id) {
    return this.request(`/products/${id}`, {
      method: "DELETE",
    })
  }

  // Users API methods
  async authenticateUser(username, password) {
    const users = await this.request("/users")
    return users.find((user) => user.username === username && user.password === password)
  }

  // Statistics
  async getStats() {
    const products = await this.getProducts()
    const activeProducts = products.filter((p) => p.status === "active")
    const avgPrice = products.length > 0 ? products.reduce((sum, p) => sum + p.price, 0) / products.length : 0

    return {
      total: products.length,
      active: activeProducts.length,
      inactive: products.length - activeProducts.length,
      avgPrice: avgPrice,
    }
  }
}

// Create global API instance
const api = new RestaurantAPI()

// Configuração do Firebase - VERSÃO CORRIGIDA
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js"
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js"

// Suas configurações do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCQf_6mykywgDQjfRehAF0P7vD-D9yGJZ0",
  authDomain: "sabor-da-casa-80628.firebaseapp.com",
  projectId: "sabor-da-casa-80628",
  storageBucket: "sabor-da-casa-80628.firebasestorage.app",
  messagingSenderId: "163603515865",
  appId: "1:163603515865:web:b9ccdea10d7b394d5771c8",
}

// Inicializar Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

// Classe para gerenciar produtos no Firebase
class FirebaseProductManager {
  constructor() {
    this.productsCollection = collection(db, "products")
    this.ordersCollection = collection(db, "orders")
    this.usersCollection = collection(db, "users")
  }

  // Buscar todos os produtos
  async getProducts() {
    try {
      const q = query(this.productsCollection, orderBy("createdAt", "desc"))
      const querySnapshot = await getDocs(q)
      const products = []

      querySnapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data(),
        })
      })

      console.log("Produtos carregados do Firebase:", products.length)
      return products
    } catch (error) {
      console.error("Erro ao buscar produtos:", error)
      throw error
    }
  }

  // Buscar apenas produtos ativos
  async getActiveProducts() {
    const allProducts = await this.getProducts()
    return allProducts.filter((product) => product.status === "active")
  }

  // Adicionar novo produto
  async addProduct(productData) {
    try {
      const product = {
        ...productData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      console.log("Adicionando produto ao Firebase:", product)
      const docRef = await addDoc(this.productsCollection, product)

      return {
        id: docRef.id,
        ...product,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    } catch (error) {
      console.error("Erro ao adicionar produto:", error)
      throw error
    }
  }

  // Atualizar produto
  async updateProduct(productId, productData) {
    try {
      const productRef = doc(db, "products", productId)
      const updatedData = {
        ...productData,
        updatedAt: serverTimestamp(),
      }

      console.log("Atualizando produto no Firebase:", productId, updatedData)
      await updateDoc(productRef, updatedData)

      return {
        id: productId,
        ...updatedData,
        updatedAt: new Date().toISOString(),
      }
    } catch (error) {
      console.error("Erro ao atualizar produto:", error)
      throw error
    }
  }

  // Excluir produto
  async deleteProduct(productId) {
    try {
      console.log("Excluindo produto do Firebase:", productId)
      const productRef = doc(db, "products", productId)
      await deleteDoc(productRef)
      return productId
    } catch (error) {
      console.error("Erro ao excluir produto:", error)
      throw error
    }
  }

  // Adicionar pedido
  async addOrder(orderData) {
    try {
      const order = {
        ...orderData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      console.log("Adicionando pedido ao Firebase:", order)
      const docRef = await addDoc(this.ordersCollection, order)

      return {
        id: docRef.id,
        ...order,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    } catch (error) {
      console.error("Erro ao adicionar pedido:", error)
      throw error
    }
  }

  // Buscar todos os pedidos
  async getOrders() {
    try {
      const q = query(this.ordersCollection, orderBy("createdAt", "desc"))
      const querySnapshot = await getDocs(q)
      const orders = []

      querySnapshot.forEach((doc) => {
        const data = doc.data()
        orders.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
        })
      })

      console.log("Pedidos carregados do Firebase:", orders.length)
      return orders
    } catch (error) {
      console.error("Erro ao buscar pedidos:", error)
      throw error
    }
  }

  // Atualizar pedido
  async updateOrder(orderId, orderData) {
    try {
      const orderRef = doc(db, "orders", orderId)
      const updatedData = {
        ...orderData,
        updatedAt: serverTimestamp(),
      }

      console.log("Atualizando pedido no Firebase:", orderId, updatedData)
      await updateDoc(orderRef, updatedData)

      return {
        id: orderId,
        ...updatedData,
        updatedAt: new Date().toISOString(),
      }
    } catch (error) {
      console.error("Erro ao atualizar pedido:", error)
      throw error
    }
  }

  // Excluir pedido
  async deleteOrder(orderId) {
    try {
      console.log("Excluindo pedido do Firebase:", orderId)
      const orderRef = doc(db, "orders", orderId)
      await deleteDoc(orderRef)
      return orderId
    } catch (error) {
      console.error("Erro ao excluir pedido:", error)
      throw error
    }
  }

  // Escutar mudanças em tempo real nos produtos
  onProductsChange(callback) {
    const q = query(this.productsCollection, orderBy("createdAt", "desc"))

    console.log("Configurando listener em tempo real para produtos...")
    return onSnapshot(
      q,
      (querySnapshot) => {
        const products = []
        querySnapshot.forEach((doc) => {
          const data = doc.data()
          products.push({
            id: doc.id,
            ...data,
            // Converter timestamps para strings se necessário
            createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
            updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          })
        })
        console.log("Produtos atualizados em tempo real:", products.length)
        callback(products)
      },
      (error) => {
        console.error("Erro ao escutar mudanças nos produtos:", error)
      },
    )
  }

  // Escutar mudanças em tempo real nos pedidos
  onOrdersChange(callback) {
    const q = query(this.ordersCollection, orderBy("createdAt", "desc"))

    console.log("Configurando listener em tempo real para pedidos...")
    return onSnapshot(
      q,
      (querySnapshot) => {
        const orders = []
        querySnapshot.forEach((doc) => {
          const data = doc.data()
          orders.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
            updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          })
        })
        console.log("Pedidos atualizados em tempo real:", orders.length)
        callback(orders)
      },
      (error) => {
        console.error("Erro ao escutar mudanças nos pedidos:", error)
      },
    )
  }

  // Autenticar usuário
  async authenticateUser(username, password) {
    if (username === "dono" && password === "sabor123") {
      return {
        id: "admin",
        username: "dono",
        name: "Proprietário do Restaurante",
        role: "admin",
      }
    }
    return null
  }

  // Obter estatísticas
  async getStats() {
    try {
      const products = await this.getProducts()
      const activeProducts = products.filter((p) => p.status === "active")
      const avgPrice = products.length > 0 ? products.reduce((sum, p) => sum + (p.price || 0), 0) / products.length : 0

      return {
        total: products.length,
        active: activeProducts.length,
        inactive: products.length - activeProducts.length,
        avgPrice: avgPrice,
      }
    } catch (error) {
      console.error("Erro ao calcular estatísticas:", error)
      return { total: 0, active: 0, inactive: 0, avgPrice: 0 }
    }
  }
}

// Instância global
window.firebaseManager = new FirebaseProductManager()

export { FirebaseProductManager }

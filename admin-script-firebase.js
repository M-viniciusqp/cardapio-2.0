// Script do admin com Firebase - VERSÃO COM UPLOAD DE IMAGEM
let currentProductId = null
let isLoggedIn = false
let products = []
let unsubscribe = null

// Inicialização
document.addEventListener("DOMContentLoaded", async () => {
  console.log("Admin Firebase script carregado!")

  // Aguardar um pouco para garantir que o Firebase foi carregado
  setTimeout(() => {
    checkLogin()
    setupEventListeners()
  }, 1000)
})

// Verificar login
function checkLogin() {
  const loginStatus = localStorage.getItem("donoLoggedIn")
  if (loginStatus === "true") {
    isLoggedIn = true
    showAdminPanel()
    initializeFirebase()
  } else {
    showLoginModal()
  }
}

// Inicializar Firebase
async function initializeFirebase() {
  try {
    showConnectionStatus("Conectando ao Firebase...", "connecting")

    let attempts = 0
    while (!window.firebaseManager && attempts < 10) {
      await new Promise((resolve) => setTimeout(resolve, 500))
      attempts++
    }

    if (!window.firebaseManager) {
      throw new Error("Firebase não disponível")
    }

    await loadProducts()
    await updateStats()
    setupRealtimeListener()

    showConnectionStatus("Conectado ao Firebase", "online")
    console.log("Firebase inicializado com sucesso!")
  } catch (error) {
    console.error("Erro ao inicializar Firebase:", error)
    showConnectionStatus("Erro de conexão com Firebase", "offline")
    showMessage("Erro ao conectar com o banco de dados. Verifique sua conexão.", "error")
  }
}

// Configurar listener para mudanças em tempo real
function setupRealtimeListener() {
  if (window.firebaseManager) {
    unsubscribe = window.firebaseManager.onProductsChange((newProducts) => {
      console.log("Produtos atualizados via listener:", newProducts.length)
      products = newProducts
      renderProducts()
      updateStats()
    })
  }
}

// Função de login
function handleLogin(e) {
  e.preventDefault()
  console.log("Tentando fazer login...")

  const username = document.getElementById("username").value
  const password = document.getElementById("password").value

  if (username === "dono" && password === "sabor123") {
    console.log("Login bem-sucedido!")

    isLoggedIn = true
    localStorage.setItem("donoLoggedIn", "true")

    showAdminPanel()
    showMessage("Login realizado com sucesso!", "success")

    initializeFirebase()
  } else {
    console.log("Credenciais incorretas!")
    showMessage("Usuário ou senha incorretos!", "error")
  }
}

// Mostrar painel admin
function showAdminPanel() {
  document.getElementById("loginModal").classList.remove("active")
  document.getElementById("adminHeader").style.display = "block"
  document.getElementById("mainContent").style.display = "block"
}

// Mostrar modal de login
function showLoginModal() {
  document.getElementById("loginModal").classList.add("active")
  document.getElementById("adminHeader").style.display = "none"
  document.getElementById("mainContent").style.display = "none"
}

// Logout
function logout() {
  isLoggedIn = false
  localStorage.removeItem("donoLoggedIn")

  if (unsubscribe) {
    unsubscribe()
    unsubscribe = null
  }

  showLoginModal()
  showMessage("Logout realizado com sucesso!", "success")
}

// Configurar event listeners
function setupEventListeners() {
  // Preview de imagem
  const imageInput = document.getElementById("productImage")
  if (imageInput) {
    imageInput.addEventListener("change", previewImage)
  }

  // Fechar modal clicando fora
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("active")
      }
    })
  })
}

// Carregar produtos do Firebase
async function loadProducts() {
  try {
    showLoading("Carregando produtos do Firebase...")

    if (window.firebaseManager) {
      products = await window.firebaseManager.getProducts()
      console.log("Produtos carregados:", products.length)
      renderProducts()
    }
  } catch (error) {
    console.error("Erro ao carregar produtos:", error)
    showMessage("Erro ao carregar produtos do Firebase.", "error")
  } finally {
    hideLoading()
  }
}

// Abrir modal de adicionar
function openAddModal() {
  if (!isLoggedIn) return

  document.getElementById("modalTitle").textContent = "Adicionar Novo Prato"
  document.getElementById("productForm").reset()
  document.getElementById("productId").value = ""
  document.getElementById("imagePreview").innerHTML = ""
  document.getElementById("productModal").classList.add("active")
}

// Editar produto
function editProduct(id) {
  if (!isLoggedIn) return

  const product = products.find((p) => p.id === id)
  if (!product) return

  document.getElementById("modalTitle").textContent = "Editar Prato"
  document.getElementById("productId").value = product.id
  document.getElementById("productName").value = product.name
  document.getElementById("productDescription").value = product.description
  document.getElementById("productPrice").value = product.price
  document.getElementById("productStatus").value = product.status

  // Mostrar preview da imagem
  const preview = document.getElementById("imagePreview")
  preview.innerHTML = `<img src="${product.image}" alt="Preview">`

  document.getElementById("productModal").classList.add("active")
}

// Excluir produto
function deleteProduct(id) {
  if (!isLoggedIn) return

  const product = products.find((p) => p.id === id)
  if (!product) return

  currentProductId = id
  document.getElementById("deleteProductName").textContent = product.name
  document.getElementById("deleteModal").classList.add("active")
}

// Confirmar exclusão
async function confirmDelete() {
  if (!currentProductId || !window.firebaseManager) return

  try {
    showLoading("Excluindo produto...")
    await window.firebaseManager.deleteProduct(currentProductId)
    closeDeleteModal()
    showMessage("Prato excluído com sucesso!", "success")
    currentProductId = null
  } catch (error) {
    console.error("Erro ao excluir produto:", error)
    showMessage("Erro ao excluir produto. Tente novamente.", "error")
  } finally {
    hideLoading()
  }
}

// Lidar com envio do formulário (UPLOAD DE IMAGEM)
async function handleProductSubmit(e) {
  e.preventDefault()

  if (!isLoggedIn || !window.firebaseManager) return

  try {
    showLoading("Salvando produto...")

    const formData = new FormData(e.target)
    const file = formData.get("image")
    let imageUrl = ""

    if (file && file.size > 0) {
      // Upload para Firebase Storage
      const storageRef = window.firebaseManager.getStorageRef()
      const uploadTask = await storageRef
        .child(`products/${Date.now()}_${file.name}`)
        .put(file)
      imageUrl = await uploadTask.ref.getDownloadURL()
    } else if (document.getElementById("productId").value) {
      const productId = document.getElementById("productId").value
      const existingProduct = products.find((p) => p.id === productId)
      imageUrl = existingProduct ? existingProduct.image : ""
    }

    const productData = {
      name: formData.get("name"),
      description: formData.get("description"),
      price: Number.parseFloat(formData.get("price")),
      image: imageUrl,
      status: formData.get("status"),
    }

    const productId = document.getElementById("productId").value
    if (productId) {
      await window.firebaseManager.updateProduct(productId, productData)
      showMessage("Prato atualizado com sucesso!", "success")
    } else {
      await window.firebaseManager.addProduct(productData)
      showMessage("Novo prato adicionado com sucesso!", "success")
    }

    closeProductModal()
  } catch (error) {
    console.error("Erro ao salvar produto:", error)
    showMessage("Erro ao salvar produto. Tente novamente.", "error")
  } finally {
    hideLoading()
  }
}

// Fechar modais
function closeProductModal() {
  document.getElementById("productModal").classList.remove("active")
}

function closeDeleteModal() {
  document.getElementById("deleteModal").classList.remove("active")
  currentProductId = null
}

// Preview de imagem
function previewImage(e) {
  const file = e.target.files[0]
  const preview = document.getElementById("imagePreview")

  if (file) {
    const reader = new FileReader()
    reader.onload = (event) => {
      preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`
    }
    reader.readAsDataURL(file)
  } else {
    preview.innerHTML = ""
  }
}

// Renderizar produtos
function renderProducts() {
  const productsGrid = document.getElementById("productsGrid")
  if (!productsGrid) return

  productsGrid.innerHTML = ""

  if (products.length === 0) {
    productsGrid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-utensils"></i>
        <h3>Nenhum prato cadastrado</h3>
        <p>Clique em "Adicionar Novo Prato" para começar</p>
      </div>
    `
    return
  }

  products.forEach((product) => {
    const productCard = createProductCard(product)
    productsGrid.appendChild(productCard)
  })
}

// Criar card do produto
function createProductCard(product) {
  const card = document.createElement("div")
  card.className = "product-card"
  card.innerHTML = `
    <div class="product-image">
      <img src="${product.image}" alt="${product.name}" 
           onerror="this.src='https://via.placeholder.com/300x200?text=Imagem+Indisponível'">
      <span class="product-status ${product.status === "active" ? "status-active" : "status-inactive"}">
        ${product.status === "active" ? "Ativo" : "Inativo"}
      </span>
    </div>
    <div class="product-content">
      <h3 class="product-name">${product.name}</h3>
      <p class="product-description">${product.description}</p>
      <div class="product-price">R$ ${product.price.toFixed(2).replace(".", ",")}</div>
      <div class="product-meta">
        <small>Criado: ${formatDate(product.createdAt)}</small>
        ${product.updatedAt !== product.createdAt ? `<small>Atualizado: ${formatDate(product.updatedAt)}</small>` : ""}
      </div>
      <div class="product-actions">
        <button class="btn btn-primary btn-small" onclick="editProduct('${product.id}')">
          <i class="fas fa-edit"></i>
          Editar
        </button>
        <button class="btn btn-danger btn-small" onclick="deleteProduct('${product.id}')">
          <i class="fas fa-trash"></i>
          Excluir
        </button>
      </div>
    </div>
  `
  return card
}

// Atualizar estatísticas
async function updateStats() {
  try {
    if (window.firebaseManager) {
      const stats = await window.firebaseManager.getStats()

      document.getElementById("totalProducts").textContent = stats.total
      document.getElementById("activeProducts").textContent = stats.active
      document.getElementById("avgPrice").textContent = `R$ ${stats.avgPrice.toFixed(2).replace(".", ",")}`
    }
  } catch (error) {
    console.error("Erro ao atualizar estatísticas:", error)
  }
}

// Funções utilitárias
function formatDate(dateString) {
  if (!dateString) return "Data não disponível"

  const date = new Date(dateString)
  if (isNaN(date.getTime())) return "Data inválida"

  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function showMessage(message, type) {
  const existingMessages = document.querySelectorAll(".message")
  existingMessages.forEach((msg) => msg.remove())

  const messageDiv = document.createElement("div")
  messageDiv.className = `message ${type}`
  messageDiv.innerHTML = `
    <i class="fas fa-${type === "success" ? "check-circle" : "exclamation-circle"}"></i>
    ${message}
  `

  const mainContent = document.querySelector(".main-content .container")
  if (mainContent) {
    mainContent.insertBefore(messageDiv, mainContent.firstChild)
  }

  setTimeout(() => {
    messageDiv.remove()
  }, 4000)
}

function showLoading(message = "Carregando...") {
  const loadingDiv = document.createElement("div")
  loadingDiv.id = "loadingOverlay"
  loadingDiv.className = "loading-overlay"
  loadingDiv.innerHTML = `
    <div class="loading-content">
      <div class="spinner"></div>
      <p>${message}</p>
    </div>
  `

  document.body.appendChild(loadingDiv)
}

function hideLoading() {
  const loadingOverlay = document.getElementById("loadingOverlay")
  if (loadingOverlay) {
    loadingOverlay.remove()
  }
}

function showConnectionStatus(message, status) {
  let statusElement = document.getElementById("connectionStatus")

  if (!statusElement) {
    statusElement = document.createElement("div")
    statusElement.id = "connectionStatus"
    statusElement.className = "connection-status"
    document.body.appendChild(statusElement)
  }

  statusElement.className = `connection-status ${status}`
  statusElement.innerHTML = `
    <i class="fas fa-${status === "online" ? "wifi" : status === "connecting" ? "spinner fa-spin" : "exclamation-triangle"}"></i>
    <span>${message}</span>
  `

  if (status === "online") {
    setTimeout(() => {
      statusElement.style.display = "none"
    }, 3000)
  } else {
    statusElement.style.display = "block"
  }
}

// Cleanup ao sair da página
window.addEventListener("beforeunload", () => {
  if (unsubscribe) {
    unsubscribe()
  }
})

// Tornar funções globais
window.handleLogin = handleLogin
window.logout = logout
window.openAddModal = openAddModal
window.editProduct = editProduct
window.deleteProduct = deleteProduct
window.confirmDelete = confirmDelete
window.handleProductSubmit = handleProductSubmit
window.closeProductModal = closeProductModal
window.closeDeleteModal = closeDeleteModal
window.previewImage = previewImage

// Script do cliente com Firebase - VERSÃO CORRIGIDA
let products = []
let unsubscribe = null

// Inicialização
document.addEventListener("DOMContentLoaded", async () => {
  console.log("Script Firebase do cliente carregado!")

  // Aguardar um pouco para garantir que o Firebase foi carregado
  setTimeout(() => {
    initializeFirebase()
    setupEventListeners()
  }, 1000)
})

// Inicializar Firebase e carregar produtos
async function initializeFirebase() {
  try {
    showConnectionStatus("Conectando ao Firebase...", "connecting")

    // Aguardar o Firebase estar disponível
    let attempts = 0
    while (!window.firebaseManager && attempts < 10) {
      await new Promise((resolve) => setTimeout(resolve, 500))
      attempts++
    }

    if (!window.firebaseManager) {
      throw new Error("Firebase não disponível")
    }

    // Carregar produtos iniciais
    await loadProducts()

    // Configurar listener para mudanças em tempo real
    setupRealtimeListener()

    showConnectionStatus("Conectado ao Firebase", "online")
    console.log("Firebase do cliente inicializado com sucesso!")
  } catch (error) {
    console.error("Erro ao inicializar Firebase:", error)
    showConnectionStatus("Erro de conexão", "offline")
    showMenuError()
  }
}

// Carregar produtos do Firebase
async function loadProducts() {
  try {
    showLoadingProducts()

    if (window.firebaseManager) {
      products = await window.firebaseManager.getActiveProducts()
      console.log("Produtos ativos carregados no cliente:", products.length)
      renderMenuProducts()
    }
  } catch (error) {
    console.error("Erro ao carregar produtos:", error)
    showMenuError()
  } finally {
    hideLoadingProducts()
  }
}

// Configurar listener para mudanças em tempo real
function setupRealtimeListener() {
  if (window.firebaseManager) {
    unsubscribe = window.firebaseManager.onProductsChange((allProducts) => {
      const activeProducts = allProducts.filter((p) => p.status === "active")

      console.log("Produtos atualizados em tempo real no cliente:", activeProducts.length)

      // Verificar se houve mudanças
      if (JSON.stringify(activeProducts) !== JSON.stringify(products)) {
        products = activeProducts
        renderMenuProducts()
        showUpdateNotification()
      }
    })
  }
}

// Renderizar produtos no menu (corrigido com botão +)
function renderMenuProducts() {
  const menuGrid = document.getElementById("menuGrid")
  if (!menuGrid) return

  console.log("Renderizando produtos no menu:", products.length)

  menuGrid.innerHTML = ""

  if (products.length === 0) {
    menuGrid.innerHTML = `
      <div class="menu-empty" style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #666;">
        <i class="fas fa-utensils" style="font-size: 3rem; margin-bottom: 1rem; color: #d1d5db;"></i>
        <h3 style="margin-bottom: 0.5rem;">Cardápio em atualização</h3>
        <p>Em breve novos pratos estarão disponíveis!</p>
      </div>
    `
    return
  }

  products.forEach((product, index) => {
    const menuCard = document.createElement("div")
    menuCard.className = "menu-card"
    menuCard.style.animationDelay = `${index * 0.1}s`

    // Agora inclui o botão (+)
    menuCard.innerHTML = `
      <div class="menu-image">
        <img src="${product.image}" alt="${product.name}" 
             onerror="this.src='https://via.placeholder.com/300x200?text=Imagem+Indisponível'"
             loading="lazy">
        <div class="menu-actions">
          <button onclick="addToCart('${product.id}')" class="add-to-cart-btn" title="Adicionar ao carrinho">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
      <div class="menu-content">
        <h3 class="menu-title">${product.name}</h3>
        <p class="menu-description">${product.description}</p>
        <p class="menu-price">R$ ${product.price.toFixed(2).replace(".", ",")}</p>
      </div>
    `
    menuGrid.appendChild(menuCard)
  })
}

// Configurar event listeners
function setupEventListeners() {
  // Navegação suave
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    })
  })

  // Efeito de scroll no header
  window.addEventListener("scroll", () => {
    const header = document.getElementById("header")
    if (header) {
      if (window.scrollY > 100) {
        header.style.backgroundColor = "rgba(153, 27, 27, 0.95)"
        header.style.backdropFilter = "blur(10px)"
      } else {
        header.style.backgroundColor = "#991b1b"
        header.style.backdropFilter = "none"
      }
    }
  })
}

// Funções utilitárias
function showLoadingProducts() {
  const menuGrid = document.getElementById("menuGrid")
  if (menuGrid) {
    menuGrid.innerHTML = `
      <div class="loading-products" style="grid-column: 1/-1; text-align: center; padding: 3rem;">
        <div class="spinner" style="margin: 0 auto 1rem;"></div>
        <p>Carregando cardápio do Firebase...</p>
      </div>
    `
  }
}

function hideLoadingProducts() {
  const loadingProducts = document.querySelector(".loading-products")
  if (loadingProducts) {
    loadingProducts.remove()
  }
}

function showMenuError() {
  const menuGrid = document.getElementById("menuGrid")
  if (menuGrid) {
    menuGrid.innerHTML = `
      <div class="menu-error" style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #dc2626;">
        <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
        <h3 style="margin-bottom: 0.5rem;">Erro ao carregar cardápio</h3>
        <p>Verifique sua conexão e tente novamente</p>
        <button onclick="location.reload()" class="btn btn-primary" style="margin-top: 1rem;">
          <i class="fas fa-refresh"></i>
          Tentar novamente
        </button>
      </div>
    `
  }
}

function showUpdateNotification() {
  // Remover notificação existente
  const existingNotification = document.querySelector(".update-notification")
  if (existingNotification) {
    existingNotification.remove()
  }

  // Criar nova notificação
  const notification = document.createElement("div")
  notification.className = "update-notification"
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-bell"></i>
      <span>Cardápio atualizado!</span>
    </div>
  `

  document.body.appendChild(notification)

  // Mostrar notificação
  setTimeout(() => {
    notification.classList.add("show")
  }, 100)

  // Esconder notificação após 3 segundos
  setTimeout(() => {
    notification.classList.remove("show")
    setTimeout(() => {
      notification.remove()
    }, 300)
  }, 3000)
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

  // Esconder status online após 3 segundos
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

// Tornar funções globais para compatibilidade
window.scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }
}

window.toggleMobileMenu = () => {
  const nav = document.getElementById("nav")
  const mobileMenu = document.getElementById("mobile-menu")

  if (nav && mobileMenu) {
    nav.classList.toggle("active")
    mobileMenu.classList.toggle("active")
  }
}

window.handleContactSubmit = (e) => {
  e.preventDefault()

  const nome = document.getElementById("nome").value
  const email = document.getElementById("email").value
  const mensagem = document.getElementById("mensagem").value

  if (!nome || !email || !mensagem) {
    alert("Por favor, preencha todos os campos!")
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    alert("Por favor, insira um email válido!")
    return
  }

  // Enviar via Netlify Forms
  const formData = new FormData(e.target)

  fetch("/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(formData).toString(),
  })
    .then(() => {
      alert(`Obrigado, ${nome}! Sua mensagem foi enviada com sucesso. Entraremos em contato em breve.`)
      e.target.reset()
    })
    .catch(() => {
      alert("Erro ao enviar a mensagem. Tente novamente mais tarde.")
    })
}

// --- NOVA FUNÇÃO: FINALIZAR PEDIDO NO FIREBASE ---
window.finalizarPedidoFirebase = async () => {
  try {
    if (!window.firebaseManager) {
      throw new Error("Firebase não disponível")
    }

    // Captura os dados do cliente
    const nome = document.getElementById("clienteNome").value
    const telefone = document.getElementById("clienteTelefone").value
    const endereco = document.getElementById("clienteEndereco").value
    const email = document.getElementById("clienteEmail")?.value || ""

    if (!nome || !telefone || !endereco) {
      alert("Por favor, preencha todos os dados do cliente!")
      return
    }

    if (!window.carrinho || window.carrinho.length === 0) {
      alert("Seu carrinho está vazio!")
      return
    }

    // Monta o pedido
    const pedido = {
      cliente: { nome, telefone, endereco, email },
      itens: window.carrinho,
      total: window.carrinho.reduce((acc, item) => acc + item.price * item.quantity, 0),
      data: new Date().toISOString()
    }

    // Salvar no Firebase
    await window.firebaseManager.addOrder(pedido)
    alert("Pedido enviado com sucesso!")

    // Limpar carrinho
    if (window.limparCarrinho) window.limparCarrinho()

  } catch (error) {
    console.error("Erro ao enviar pedido para o Firebase:", error)
    alert("Erro ao enviar o pedido. Tente novamente mais tarde.")
  }
}

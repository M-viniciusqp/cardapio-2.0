# 🔥 Configuração do Firebase para Sabor da Casa

## 📋 Passo a Passo Completo

### 1️⃣ **Criar Projeto no Firebase**

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em **"Criar um projeto"**
3. Nome do projeto: `sabor-da-casa` (ou outro nome)
4. **Desabilite** o Google Analytics (não é necessário)
5. Clique em **"Criar projeto"**

### 2️⃣ **Configurar Firestore Database**

1. No painel do Firebase, clique em **"Firestore Database"**
2. Clique em **"Criar banco de dados"**
3. Escolha **"Iniciar no modo de teste"** (permite leitura/escrita por 30 dias)
4. Selecione a localização: **"southamerica-east1 (São Paulo)"**
5. Clique em **"Concluído"**

### 3️⃣ **Configurar Aplicativo Web**

1. No painel principal, clique no ícone **"</>"** (Web)
2. Nome do app: `sabor-da-casa-web`
3. **NÃO** marque "Configurar Firebase Hosting"
4. Clique em **"Registrar app"**
5. **COPIE** as configurações que aparecem (algo como):

\`\`\`javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "sabor-da-casa.firebaseapp.com",
  projectId: "sabor-da-casa",
  storageBucket: "sabor-da-casa.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
\`\`\`

### 4️⃣ **Configurar Regras do Firestore**

1. No Firebase Console, vá em **"Firestore Database"**
2. Clique na aba **"Regras"**
3. Substitua as regras por:

\`\`\`javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir leitura e escrita na coleção products
    match /products/{document} {
      allow read, write: if true;
    }
    
    // Permitir leitura e escrita na coleção users
    match /users/{document} {
      allow read, write: if true;
    }
  }
}
\`\`\`

4. Clique em **"Publicar"**

### 5️⃣ **Atualizar o Código**

1. Abra o arquivo `firebase-config.js`
2. Substitua as configurações do Firebase pelas suas:

\`\`\`javascript
// ⚠️ SUBSTITUA PELAS SUAS CONFIGURAÇÕES
const firebaseConfig = {
  apiKey: "SUA_API_KEY_AQUI",           // ← Cole sua API Key
  authDomain: "seu-projeto.firebaseapp.com",  // ← Cole seu Auth Domain
  projectId: "seu-projeto-id",          // ← Cole seu Project ID
  storageBucket: "seu-projeto.appspot.com",   // ← Cole seu Storage Bucket
  messagingSenderId: "123456789",       // ← Cole seu Messaging Sender ID
  appId: "sua-app-id"                   // ← Cole seu App ID
};
\`\`\`

### 6️⃣ **Testar a Configuração**

1. Abra `admin-firebase-corrigido.html` no navegador
2. Faça login com: **usuário:** `dono` **senha:** `sabor123`
3. Adicione um prato de teste
4. Abra `index-firebase-corrigido.html` em outra aba
5. Verifique se o prato aparece no cardápio

### 7️⃣ **Verificar no Firebase Console**

1. Volte ao Firebase Console
2. Vá em **"Firestore Database"**
3. Você deve ver uma coleção **"products"** com seus dados

## 🚨 **Problemas Comuns**

### **Erro de CORS**
- Certifique-se de que está acessando via `http://` ou `https://`
- Não abra os arquivos diretamente (file://)

### **Erro de Permissão**
- Verifique se as regras do Firestore estão corretas
- Certifique-se de que está no "modo de teste"

### **Dados não aparecem**
- Verifique o console do navegador (F12)
- Confirme se as configurações do Firebase estão corretas

## 🎉 **Pronto!**

Agora você tem:
- ✅ **Banco de dados na nuvem**
- ✅ **Sincronização em tempo real**
- ✅ **Backup automático**
- ✅ **Acesso de qualquer lugar**

**Credenciais de acesso:**
- **Usuário:** `dono`
- **Senha:** `sabor123`

---

## 📞 **Suporte**

Se tiver problemas:
1. Verifique o console do navegador (F12)
2. Confirme se seguiu todos os passos
3. Teste primeiro localmente antes de fazer deploy

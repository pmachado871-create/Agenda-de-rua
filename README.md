# Agenda de Campo — Marcos Marins 2026

App de check-in de visitas do candidato: comércios, escolas, postos de saúde
e indústrias por bairro (e por localidade, no caso de Conselheiro Paulino).
Toda a equipe vê e marca os check-ins em tempo real, direto do celular.

## O que já está pronto

- Todo o código em `src/App.jsx` (interface + dados iniciais dos 7 bairros)
- Integração com Firestore em tempo real (`src/firebase.js`)
- Configuração de deploy pro Firebase Hosting (`firebase.json`)

O que falta é só **1) criar/ligar o Firebase** e **2) subir pro GitHub**. Passo a
passo abaixo.

---

## 1. Firebase

Você pode usar o **mesmo projeto Firebase do `crm-marins-26`** (mais simples,
um único lugar pra tudo) ou criar um projeto novo só pra esse app. Qualquer
uma das opções funciona — o app usa uma coleção própria (`agenda_campo`), que
não colide com as coleções do CRM nem do Logistica-Marins.

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Abra o projeto (ou crie um novo)
3. Vá em **Compilação → Firestore Database → Criar banco de dados**
   (modo produção, região `southamerica-east1` se estiver criando do zero)
4. Vá em **Configurações do projeto → Geral → Seus apps**. Se já existir um
   app Web (do crm-marins-26), copie o objeto `firebaseConfig` dele. Senão,
   clique em "Adicionar app → Web" e copie o `firebaseConfig` gerado.
5. Cole esse objeto em `src/firebase.js`, substituindo os `"COLE_AQUI"`.
6. Publique as regras de acesso do Firestore:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add          # selecione o projeto
   firebase deploy --only firestore:rules
   ```

## 2. Rodar localmente (pra testar antes de publicar)

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

## 3. Subir pro GitHub

```bash
cd agenda-de-campo-app
git init
git add .
git commit -m "Primeira versão da Agenda de Campo"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/agenda-de-campo.git
git push -u origin main
```

(Troque `SEU_USUARIO` pelo seu usuário do GitHub e crie o repositório vazio
no site do GitHub antes do `git push`, se ainda não existir.)

⚠️ **Antes de subir**: confira se `src/firebase.js` está no `.gitignore` ou
não. Como o app não usa autenticação (igual aos outros), essas chaves não são
secretas por natureza — mas se preferir mais cuidado, dá pra mover para
variáveis de ambiente (`.env`, que já está no `.gitignore`) e usar
`import.meta.env.VITE_FIREBASE_API_KEY` etc. no lugar dos valores fixos.

## 4. Publicar (deploy)

Duas opções, iguais ao que você já usa nos outros apps:

**Opção A — Vercel** (mesma que o crm-marins-26 e o Logistica-Marins):
1. Importe o repositório em [vercel.com/new](https://vercel.com/new)
2. Framework preset: **Vite**
3. Deploy — pronto, link público gerado automaticamente

**Opção B — Firebase Hosting**:
```bash
npm run build
firebase deploy --only hosting
```

## Estrutura de dados no Firestore

Coleção `agenda_campo`, com 2 documentos:
- `agenda_campo/checkins` — objeto `{ [idDoLocal]: { checked, checkedAt } }`
- `agenda_campo/custom-locations` — objeto `{ items: [...locais adicionados pela equipe] }`

Os locais que já vêm prontos (comércios, escolas, postos, indústrias
levantados no Google Maps) ficam direto no código (`src/App.jsx`, array
`SEED`) — não é preciso banco de dados pra eles, só os check-ins e os locais
novos adicionados pela equipe é que ficam salvos no Firestore.

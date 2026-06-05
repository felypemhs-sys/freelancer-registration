# Guia de Integração - Freelancer Pro

Este documento descreve como integrar o formulário frontend com o Google Sheets e Google Drive, além de sugestões para o backend futuro.

## 1. Integração com Google Sheets (Dados)

Para salvar os dados sem um servidor próprio, a melhor forma é usar o **Google Apps Script**.

### Passos:
1. Crie uma nova Planilha Google.
2. Vá em `Extensões` > `Apps Script`.
3. Cole o seguinte código (exemplo simplificado):

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = e.parameter;
  
  sheet.appendRow([
    new Date(), 
    data.nome, 
    data.cpf, 
    data.email, 
    data.telefone, 
    data.endereco,
    data.doc_frente_url, // URL gerada após upload no Drive
    data.doc_verso_url,
    data.doc_selfie_url
  ]);
  
  return ContentService.createTextOutput("Sucesso").setMimeType(ContentService.MimeType.TEXT);
}
```

4. Clique em `Implantar` > `Nova implantação` > `App da Web`.
5. Configure para "Qualquer pessoa" ter acesso.
6. Use a URL gerada no `fetch()` do arquivo `js/main.js`.

## 2. Integração com Google Drive (Documentos)

Para salvar os arquivos, você precisará converter os arquivos `File` em `Base64` no JavaScript e enviá-los para o Apps Script.

### Exemplo de função JS para conversão:
```javascript
async function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = error => reject(error);
  });
}
```

## 3. Estrutura de Backend Futuro

Para uma solução mais robusta e escalável, recomenda-se:

- **Linguagem:** Node.js com Express ou Python com FastAPI.
- **Autenticação:** JWT para proteger as rotas de administração.
- **Storage:** AWS S3 ou Google Cloud Storage (melhor que o Drive para produção).
- **Banco de Dados:** PostgreSQL ou MongoDB para gerenciar o status dos cadastros.

## 4. Segurança (LGPD)

- Os dados são sensíveis (CPF, RG, Fotos).
- Certifique-se de que a planilha e a pasta do Drive não sejam públicas.
- Utilize HTTPS em todo o fluxo.
- Implemente uma política de exclusão de dados após o período de análise.

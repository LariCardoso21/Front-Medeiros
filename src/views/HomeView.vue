<template>
  <div class="dashboard">

    <div class="cabecalho-pagina">
      <h1>Dashboard</h1>
      <p>Bem-vindo ao sistema!</p>
    </div>

    <div class="cartoes">

      <div class="cartao">
        <span>Total de obras</span>
        <h2>12</h2>
      </div>

      <div class="cartao">
        <span>Pendências</span>
        <h2>8</h2>
      </div>

    </div>

    <div class="obras-recentes">

      <h2>Obras recentes</h2>

      <div class="obra">
        <strong>Residencial Jardim</strong>
        <span>Em andamento</span>
      </div>

      <div class="obra">
        <strong>Apartamento 101</strong>
        <span>Em inspeção</span>
      </div>

      <div class="obra">
        <strong>Casa do Lago</strong>
        <span>Em andamento</span>
      </div>

    </div>

  </div>
</template>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.cabecalho-pagina {
  margin-bottom: 25px;
}

.cabecalho-pagina h1 {
  font-size: 28px;
  margin-bottom: 7px;
}

.cabecalho-pagina p {
  color: #777;
  font-size: 14px;
}

.cartoes {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 25px;
}

.cartao {
  background: white;
  border: 1px solid #e3e3e3;
  border-radius: 12px;
  padding: 24px;
}

.cartao span {
  color: #777;
  font-size: 13px;
}

.cartao h2 {
  font-size: 30px;
  margin-top: 12px;
}

.obras-recentes {
  background: white;
  border: 1px solid #e3e3e3;
  border-radius: 12px;
  padding: 24px;
}

.obras-recentes h2 {
  font-size: 18px;
  margin-bottom: 20px;
}

.obra {
  padding: 17px 0;
  border-top: 1px solid #eee;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 14px;
}

.obra span {
  color: #8c3d20;
  font-size: 12px;
}

@media (max-width: 650px) {
  .cartoes {
    grid-template-columns: 1fr;
  }
}
</style>
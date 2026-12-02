export default {
  fetch(): Response {
    return Response.json({ erro: 'Rota não encontrada.' }, { status: 404 });
  },
} satisfies ExportedHandler;

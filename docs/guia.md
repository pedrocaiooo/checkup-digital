# Guia de boas práticas de segurança digital

**Check-up Digital — Segurança digital para pequenos negócios**
Projeto de extensão — Ciência da Computação, UFPB (UCE – Projeto Integrado I, 2026.2)

> Dicas simples para proteger as contas, os aparelhos e as informações do seu negócio. Não é preciso saber de tecnologia: comece pelo que for mais fácil e vá avançando.

*Este guia é a versão para impressão/PDF do conteúdo exibido na página `/guia` da aplicação (`src/config/site.ts`, constante `GUIA`). Mantenha os dois em sincronia.*

---

## 1. Senhas fortes e diferentes

Quando uma senha vaza, criminosos testam a mesma senha em outros sites. Por isso, cada conta importante deve ter a sua.

- Use senhas longas, como uma frase com várias palavras, números e símbolos.
- Não repita senhas, principalmente no e-mail e no banco.
- Um gerenciador de senhas pode guardar todas para você.
- Troque a senha logo que suspeitar de vazamento.
- Nunca conte sua senha a ninguém, nem a quem diz ser do suporte.

Fonte: CERT.br — fascículo “Autenticação”: <https://cartilha.cert.br/fasciculos/autenticacao/fasciculo-autenticacao.pdf>

## 2. Verificação em duas etapas e recuperação de contas

A verificação em duas etapas pede uma confirmação extra, geralmente no celular, além da senha. Assim, a senha sozinha não basta para entrar.

Ter e-mail e telefone de recuperação atualizados ajuda você a recuperar a conta antes de um criminoso.

- Ative a verificação em duas etapas no e-mail, no WhatsApp e nas redes sociais do negócio.
- Nunca repasse códigos de verificação que chegam para você.
- Revise o e-mail e o telefone de recuperação das contas principais.
- Guarde os códigos de recuperação em local seguro, fora do celular.

Fonte: CERT.br — fascículo “Autenticação”: <https://cartilha.cert.br/fasciculos/autenticacao/fasciculo-autenticacao.pdf>

## 3. Proteção do celular e do computador

O celular costuma guardar conversas com clientes, fotos, banco e redes sociais. Protegê-lo é proteger o negócio.

- Ative senha, PIN ou biometria para desbloquear o celular.
- Configure o bloqueio automático da tela após poucos minutos.
- No computador, bloqueie a tela ao se afastar (no Windows: tecla Windows + L).
- Instale aplicativos apenas da loja oficial.

Fonte: CERT.br — fascículo “Celulares e Tablets”: <https://cartilha.cert.br/fasciculos/celulares-e-tablets/fasciculo-celulares-e-tablets.pdf>

## 4. Atualizações em dia

Atualizações corrigem falhas de segurança. Aparelho desatualizado é mais fácil de invadir.

- Ative as atualizações automáticas do sistema e dos aplicativos.
- Baixe atualizações apenas de fontes oficiais.
- Se usa antivírus, confira se ele está ativo e atualizado.

Fonte: CERT.br — fascículo “Computadores”: <https://cartilha.cert.br/fasciculos/computadores/fasciculo-computadores.pdf>

## 5. Atenção a links, mensagens e sites

Golpes costumam chegar por mensagem, e-mail ou rede social, com links falsos e pedidos urgentes de pagamento ou de códigos.

- Antes de clicar, confira quem enviou e para onde o link leva.
- Desconfie de urgência, prêmios, cobranças e pedidos de dinheiro.
- Confirme pedidos por outro canal, ligando para um número que você já conhece.
- Antes de digitar dados, confira o endereço do site na barra do navegador.

Fonte: CERT.br — fascículo “Golpes: Evite Fraudes”: <https://cartilha.cert.br/fasciculos/golpes-evite-fraudes/fasciculo-golpes-evite-fraudes.pdf>

## 6. Cópias de segurança (backup)

Defeito, furto ou vírus podem apagar arquivos importantes. Com backup, você recupera o que importa.

- Liste o que o negócio não pode perder: fotos de produtos, planilhas, contatos, notas.
- Ative o backup automático na nuvem ou copie para um HD externo com frequência definida.
- Teste de vez em quando se consegue restaurar um arquivo.

Fonte: CERT.br — fascículo “Backup”: <https://cartilha.cert.br/fasciculos/backup/fasciculo-backup.pdf>

## 7. Caiu em um golpe? Aja rápido

Agir logo diminui o prejuízo. Não espere que outra pessoa resolva.

- Troque a senha da conta afetada e ative a verificação em duas etapas.
- Avise o banco ou a plataforma pelos canais oficiais.
- Avise clientes e contatos se sua conta estiver sendo usada para pedir dinheiro.
- Registre um boletim de ocorrência quando houver prejuízo.

Fonte: CERT.br — fascículo “Golpes: Caiu? Veja o que Fazer”: <https://cartilha.cert.br/fasciculos/golpes-o-que-fazer/fasciculo-golpes-o-que-fazer.pdf>

---

## Checklist rápido

- [ ] Senhas longas e diferentes nas contas principais
- [ ] Verificação em duas etapas ativada no e-mail, WhatsApp e redes sociais
- [ ] E-mail e telefone de recuperação revisados
- [ ] Bloqueio de tela no celular e no computador
- [ ] Atualizações automáticas ativadas
- [ ] Hábito de conferir links, remetentes e endereços de sites
- [ ] Backup dos arquivos importantes, com restauração testada

*Marcar um item é uma anotação pessoal, não uma verificação técnica.*

---

## Sobre este material

Material educativo de autoria da equipe do Check-up Digital (UFPB), baseado na Cartilha de Segurança para Internet do CERT.br (<https://cartilha.cert.br/fasciculos/>, consulta em 01/12/2026). Não substitui orientação técnica especializada. O diagnóstico do Check-up Digital é educativo e baseado em respostas autorrelatadas; não é auditoria nem certificação de segurança.

### Referências

- CERT.br. *Cartilha de Segurança para Internet: fascículos.* <https://cartilha.cert.br/fasciculos/>
- EGELMAN, S.; PEER, E. Scaling the Security Wall: Developing a Security Behavior Intentions Scale (SeBIS). *Proceedings of CHI 2015*, p. 2873–2882. DOI: <https://doi.org/10.1145/2702123.2702249>. (Questionário usado em tradução/adaptação própria, sem validação brasileira.)
- SAWAYA, Y. et al. Self-Confidence Trumps Knowledge: A Cross-Cultural Study of Security Behavior. *Proceedings of CHI 2017*. DOI: <https://doi.org/10.1145/3025453.3025926>. (Usado para conferir os itens invertidos da SeBIS.)

Contato da equipe: pedrocaioalonso.pc@gmail.com

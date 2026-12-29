import { useEffect, useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Form from "react-bootstrap/Form";
import Pagination from "react-bootstrap/Pagination";

function ListaEstadios() {
  const [lista, setLista] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const estadiosPorPagina = 6;

  useEffect(() => {
    const dadosGuardados = localStorage.getItem("estadios");

    if (dadosGuardados !== null) {
      setLista(JSON.parse(dadosGuardados));
      return;
    }

    fetch(
      "https://api.sheety.co/63d4983702e4defa82c4a37331195657/trabalhoIw/estadios",
      {
        headers: {
          Authorization: process.env.REACT_APP_SHEETY_AUTH,
        },
      }
    )
      .then((response) => response.json())
      .then((dados) => {
        setLista(dados.estadios);

        localStorage.setItem("estadios", JSON.stringify(dados.estadios));
      })
      .catch((erro) => console.error(erro));
  }, []);

  const estadiosFiltrados = lista.filter((estadio) => {
    return estadio.nome
      .toLowerCase()
      .includes(pesquisa.trim().toLowerCase());
  });

  const totalPaginas = Math.ceil(estadiosFiltrados.length / estadiosPorPagina);

  const inicio = (paginaAtual - 1) * estadiosPorPagina;
  const estadiosDaPagina = estadiosFiltrados.slice(
    inicio,
    inicio + estadiosPorPagina
  );

  const cartoes = estadiosDaPagina.map((estadio) => {
    return (
      <Col key={estadio.id}>
        <Card className="h-100">
          <Card.Img
            variant="top"
            src={estadio.imagemUrl}
            alt={estadio.nome}
            style={{ height: "200px", objectFit: "cover" }}
          />

          <Card.Body>
            <Card.Title as="h2" className="h5">
              {estadio.nome}
            </Card.Title>

            <Card.Text>
              {estadio.cidade}, {estadio.pais}
            </Card.Text>

            <Card.Text>Capacidade: {estadio.capacidade}</Card.Text>

            <Card.Text>{estadio.descricao}</Card.Text>
          </Card.Body>
        </Card>
      </Col>
    );
  });

  const botoesPaginas = [];

  for (let numero = 1; numero <= totalPaginas; numero++) {
    const distancia = Math.abs(numero - paginaAtual);
    const extremo = numero === 1 || numero === totalPaginas;

    if (distancia <= 1 || extremo) {
      botoesPaginas.push(
        <Pagination.Item
          key={numero}
          active={numero === paginaAtual}
          onClick={() => setPaginaAtual(numero)}
        >
          {numero}
        </Pagination.Item>
      );
    } else if (distancia === 2) {
      botoesPaginas.push(<Pagination.Ellipsis key={"e" + numero} disabled />);
    }
  }

  return (
    <Container className="py-4">
      <h1 className="mb-4">Lista de estádios</h1>

      <Form.Group className="mb-4" controlId="pesquisaEstadios">
        <Form.Label>Pesquisar por nome do estádio</Form.Label>

        <Form.Control
          type="search"
          placeholder="Ex.: Emirates"
          value={pesquisa}
          onChange={(event) => {
            setPesquisa(event.target.value);
            setPaginaAtual(1);
          }}
        />
      </Form.Group>

      <p className="text-muted">
        Resultados encontrados: {estadiosFiltrados.length}
      </p>

      {estadiosFiltrados.length === 0 ? (
        <p>Não foram encontrados estádios para esta pesquisa.</p>
      ) : (
        <>
          <Row xs={1} md={2} lg={3} className="g-4">
            {cartoes}
          </Row>

          {totalPaginas > 1 && (
            <Pagination
              size="sm"
              className="justify-content-center flex-wrap mt-4"
            >
              <Pagination.Prev
                disabled={paginaAtual === 1}
                onClick={() => setPaginaAtual(paginaAtual - 1)}
              />

              {botoesPaginas}

              <Pagination.Next
                disabled={paginaAtual === totalPaginas}
                onClick={() => setPaginaAtual(paginaAtual + 1)}
              />
            </Pagination>
          )}
        </>
      )}
    </Container>
  );
}

export default ListaEstadios;
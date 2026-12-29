import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

const URL_API =
  "https://api.sheety.co/63d4983702e4defa82c4a37331195657/trabalhoIw/estadios";

function Admin() {
  const [lista, setLista] = useState([]);
  const navigate = useNavigate();
    const [novo, setNovo] = useState({
    nome: "",
    cidade: "",
    pais: "",
    liga: "",
    capacidade: "",
    descricao: "",
    imagemUrl: "",
  });

  function alterarCampo(event) {
    setNovo({ ...novo, [event.target.name]: event.target.value });
  }
  function carregarEstadios(forcar) {
    const dadosGuardados = localStorage.getItem("estadios");

    if (dadosGuardados !== null && !forcar) {
      setLista(JSON.parse(dadosGuardados));
      return;
    }

    fetch(URL_API, {
      headers: {
        Authorization: process.env.REACT_APP_SHEETY_AUTH,
      },
    })
      .then((response) => response.json())
      .then((dados) => {
        setLista(dados.estadios);
        localStorage.setItem("estadios", JSON.stringify(dados.estadios));
      })
      .catch((erro) => console.error(erro));
  }

  useEffect(() => {
    carregarEstadios(false);
  }, []);

  function terminarSessao() {
    sessionStorage.removeItem("autenticado");
    navigate("/login");
  }

  function apagarEstadio(estadio) {
    const confirmou = window.confirm("Apagar o estádio " + estadio.nome + "?");

    if (!confirmou) {
      return;
    }

    fetch(URL_API + "/" + estadio.id, {
      method: "DELETE",
      headers: {
        Authorization: process.env.REACT_APP_SHEETY_AUTH,
      },
    })
       .then((response) => {
        if (response.ok) {
          carregarEstadios(true);
        } else {
          response.text().then((texto) => {
            console.error("Erro ao apagar:", response.status, texto);
          });
        }
      })
  }
    function criarEstadio(event) {
    event.preventDefault();

    fetch(URL_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: process.env.REACT_APP_SHEETY_AUTH,
      },
      body: JSON.stringify({
        estadio: { ...novo, capacidade: Number(novo.capacidade) },
      }),
    })
      .then((response) => {
        if (response.ok) {
          setNovo({
            nome: "",
            cidade: "",
            pais: "",
            liga: "",
            capacidade: "",
            descricao: "",
            imagemUrl: "",
          });
          carregarEstadios(true);
        } else {
          response.text().then((texto) => {
            console.error("Erro ao criar:", response.status, texto);
          });
        }
      })
      .catch((erro) => console.error(erro));
  }
  const linhas = lista.map((estadio) => {
    return (
      <tr key={estadio.id}>
        <td>{estadio.id}</td>
        <td>{estadio.nome}</td>
        <td>{estadio.cidade}</td>
        <td>{estadio.pais}</td>
        <td>{estadio.capacidade}</td>
        <td>
          <Button
            variant="danger"
            size="sm"
            onClick={() => apagarEstadio(estadio)}
          >
            Apagar
          </Button>
        </td>
      </tr>
    );
  });

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Backoffice</h1>

        <Button variant="outline-danger" onClick={terminarSessao}>
          Terminar sessão
        </Button>
      </div>

      <p className="text-muted">Total de estádios: {lista.length}</p>
            <Form onSubmit={criarEstadio} className="mb-4">
        <h2 className="h5">Novo estádio</h2>

        <Row className="g-2">
          <Col xs={12} md={6}>
            <Form.Control name="nome" placeholder="Nome" value={novo.nome} onChange={alterarCampo} required />
          </Col>
          <Col xs={6} md={3}>
            <Form.Control name="cidade" placeholder="Cidade" value={novo.cidade} onChange={alterarCampo} required />
          </Col>
          <Col xs={6} md={3}>
            <Form.Control name="pais" placeholder="País" value={novo.pais} onChange={alterarCampo} required />
          </Col>
          <Col xs={6} md={3}>
            <Form.Control name="liga" placeholder="Liga" value={novo.liga} onChange={alterarCampo} />
          </Col>
          <Col xs={6} md={3}>
            <Form.Control name="capacidade" type="number" placeholder="Capacidade" value={novo.capacidade} onChange={alterarCampo} required />
          </Col>
          <Col xs={12} md={6}>
            <Form.Control name="imagemUrl" placeholder="URL da imagem" value={novo.imagemUrl} onChange={alterarCampo} />
          </Col>
          <Col xs={12}>
            <Form.Control name="descricao" placeholder="Descrição" value={novo.descricao} onChange={alterarCampo} />
          </Col>
        </Row>

        <Button type="submit" className="mt-3">
          Adicionar estádio
        </Button>
      </Form>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Cidade</th>
            <th>País</th>
            <th>Capacidade</th>
            <th>Ações</th>
          </tr>
        </thead>

        <tbody>{linhas}</tbody>
      </Table>
    </Container>
  );
}

export default Admin;   
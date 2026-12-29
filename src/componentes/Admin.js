import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Alert from "react-bootstrap/Alert";

const URL_API =
  "https://api.sheety.co/63d4983702e4defa82c4a37331195657/trabalhoIw/estadios";

const FORMULARIO_VAZIO = {
  nome: "",
  cidade: "",
  pais: "",
  liga: "",
  capacidade: "",
  descricao: "",
  imagemUrl: "",
};

function Admin() {
  const [lista, setLista] = useState([]);
  const [novo, setNovo] = useState(FORMULARIO_VAZIO);
  const [idEmEdicao, setIdEmEdicao] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const navigate = useNavigate();

  function mostrarMensagem(tipo, texto) {
    setMensagem({ tipo: tipo, texto: texto });
  }

  useEffect(() => {
    if (mensagem === null) {
      return;
    }

    const temporizador = setTimeout(() => {
      setMensagem(null);
    }, 5000);

    return () => clearTimeout(temporizador);
  }, [mensagem]);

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
      .catch((erro) => {
        console.error(erro);
        mostrarMensagem("danger", "Não foi possível carregar os estádios.");
      });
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
          if (idEmEdicao === estadio.id) {
            setIdEmEdicao(null);
            setNovo(FORMULARIO_VAZIO);
          }
          carregarEstadios(true);
          mostrarMensagem(
            "success",
            "Estádio \"" + estadio.nome + "\" apagado com sucesso."
          );
        } else {
          response.text().then((texto) => {
            console.error("Erro ao apagar:", response.status, texto);
          });
          mostrarMensagem("danger", "Não foi possível apagar o estádio.");
        }
      })
      .catch((erro) => {
        console.error(erro);
        mostrarMensagem("danger", "Erro de ligação ao apagar o estádio.");
      });
  }

  function iniciarEdicao(estadio) {
    setIdEmEdicao(estadio.id);
    setNovo({
      nome: estadio.nome || "",
      cidade: estadio.cidade || "",
      pais: estadio.pais || "",
      liga: estadio.liga || "",
      capacidade: estadio.capacidade || "",
      descricao: estadio.descricao || "",
      imagemUrl: estadio.imagemUrl || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicao() {
    setIdEmEdicao(null);
    setNovo(FORMULARIO_VAZIO);
  }

  function guardarEstadio(event) {
    event.preventDefault();

    const emEdicao = idEmEdicao !== null;

    const pergunta = emEdicao
      ? "Guardar as alterações ao estádio " + novo.nome + "?"
      : "Adicionar o estádio " + novo.nome + "?";

    if (!window.confirm(pergunta)) {
      return;
    }

    const url = emEdicao ? URL_API + "/" + idEmEdicao : URL_API;

    fetch(url, {
      method: emEdicao ? "PUT" : "POST",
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
          mostrarMensagem(
            "success",
            emEdicao
              ? "Estádio \"" + novo.nome + "\" atualizado com sucesso."
              : "Estádio \"" + novo.nome + "\" adicionado com sucesso."
          );
          setIdEmEdicao(null);
          setNovo(FORMULARIO_VAZIO);
          carregarEstadios(true);
        } else {
          response.text().then((texto) => {
            console.error("Erro ao guardar:", response.status, texto);
          });
          mostrarMensagem("danger", "Não foi possível guardar o estádio.");
        }
      })
      .catch((erro) => {
        console.error(erro);
        mostrarMensagem("danger", "Erro de ligação ao guardar o estádio.");
      });
  }

  const linhas = lista.map((estadio) => {
    return (
      <tr key={estadio.id}>
        <td className="text-nowrap">{estadio.id}</td>
        <td>{estadio.nome}</td>
        <td>{estadio.cidade}</td>
        <td className="text-nowrap">{estadio.pais}</td>
        <td className="text-nowrap">{estadio.capacidade}</td>
        <td className="text-nowrap">
          <Button
            variant="primary"
            size="sm"
            className="me-1 py-0 px-2"
            onClick={() => iniciarEdicao(estadio)}
          >
            Editar
          </Button>

          <Button
            variant="danger"
            size="sm"
            className="py-0 px-2"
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

      {mensagem !== null && (
        <Alert
          variant={mensagem.tipo}
          dismissible
          onClose={() => setMensagem(null)}
        >
          {mensagem.texto}
        </Alert>
      )}

      <p className="text-muted">Total de estádios: {lista.length}</p>

      <Form onSubmit={guardarEstadio} className="mb-4">
        <h2 className="h5">
          {idEmEdicao !== null ? "Editar estádio" : "Novo estádio"}
        </h2>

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
          {idEmEdicao !== null ? "Guardar alterações" : "Adicionar estádio"}
        </Button>

        {idEmEdicao !== null && (
          <Button
            variant="secondary"
            className="mt-3 ms-2"
            onClick={cancelarEdicao}
          >
            Cancelar
          </Button>
        )}
      </Form>

      <Table
        striped
        bordered
        hover
        responsive
        size="sm"
        style={{ fontSize: "0.85rem" }}
      >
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
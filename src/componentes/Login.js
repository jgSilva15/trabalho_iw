import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";

function Login() {
  const [utilizador, setUtilizador] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");
  const navigate = useNavigate();

  function entrar(event) {
    event.preventDefault();

    if (
      utilizador === process.env.REACT_APP_ADMIN_USER &&
      password === process.env.REACT_APP_ADMIN_PASS
    ) {
      sessionStorage.setItem("autenticado", "sim");
      navigate("/admin");
    } else {
      setErro("Utilizador ou palavra-passe incorretos.");
    }
  }

  return (
    <Container className="py-4" style={{ maxWidth: "400px" }}>
      <h1 className="mb-4">Login</h1>

      {erro && <Alert variant="danger">{erro}</Alert>}

      <Form onSubmit={entrar}>
        <Form.Group className="mb-3" controlId="loginUtilizador">
          <Form.Label>Utilizador</Form.Label>
          <Form.Control
            type="text"
            value={utilizador}
            onChange={(event) => setUtilizador(event.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="loginPassword">
          <Form.Label>Palavra-passe</Form.Label>
          <Form.Control
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </Form.Group>

        <Button type="submit" className="w-100">
          Entrar
        </Button>
      </Form>
    </Container>
  );
}

export default Login;
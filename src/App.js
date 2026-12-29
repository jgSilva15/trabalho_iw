import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Container from "react-bootstrap/Container";
import ListaEstadios from "./componentes/ListaEstadios";
import Login from "./componentes/Login";
import Admin from "./componentes/Admin";
import RotaProtegida from "./componentes/RotaProtegida";

function App() {
  return (
    <BrowserRouter>
      <Navbar bg="dark" data-bs-theme="dark" expand="sm">
        <Container>
          <Navbar.Brand as={Link} to="/">
            Estádios
          </Navbar.Brand>

                    <Nav className="ms-auto flex-row gap-3">
            <Nav.Link as={Link} to="/">
              Catálogo
            </Nav.Link>
            <Nav.Link as={Link} to="/login">
              Backoffice
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      <Routes>
        <Route path="/" element={<ListaEstadios />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <RotaProtegida>
              <Admin />
            </RotaProtegida>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
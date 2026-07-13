import { useDocumentTitle } from "../../controllers/hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle("Yanet Fashion | 404");

  return <h2>404 - Página no encontrada</h2>;
};

export default NotFound;

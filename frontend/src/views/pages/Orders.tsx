import { MisPedidos } from '../components/MisPedidos';
import { useDocumentTitle } from '../../controllers/hooks/useDocumentTitle';

export default function Orders() {
  useDocumentTitle('Yanet Fashion | Mis Pedidos');
  return <MisPedidos />;
}

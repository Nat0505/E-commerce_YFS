import { MisPedidos } from '../components/MisPedidos';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function Orders() {
  useDocumentTitle('AUREM | Mis Pedidos');
  return <MisPedidos />;
}

import { dependenciasReparto } from '@/composicion';
import { ListaPedidos } from '@/features/reparto';

export default function PantallaRuta() {
  return <ListaPedidos deps={dependenciasReparto} />;
}

// API pública de reparto: lo único que se importa desde afuera.
export { DetallePedido } from './ui/DetallePedido';
export { ListaPedidos } from './ui/ListaPedidos';
export { observarContextoRuta, pedidoAbierto } from './model/reparto';
export type { ContextoRuta } from './model/reparto';
export type { DependenciasReparto } from './model/dependencias';

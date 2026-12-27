export interface DependenciasChat {
  /** Solo se escribe al consumidor mientras su pedido sigue abierto. */
  pedidoAbierto(pedidoId: string): boolean;
}

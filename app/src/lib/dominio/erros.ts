export type CodigoErro = "VALIDACAO" | "NAO_ENCONTRADO" | "CONFLITO";

export class ErroAplicacao extends Error {
  readonly codigo: CodigoErro;

  constructor(codigo: CodigoErro, mensagem: string) {
    super(mensagem);
    this.name = "ErroAplicacao";
    this.codigo = codigo;
  }
}

export class ErroValidacao extends ErroAplicacao {
  constructor(mensagem: string) {
    super("VALIDACAO", mensagem);
    this.name = "ErroValidacao";
  }
}

export class ErroNaoEncontrado extends ErroAplicacao {
  constructor(mensagem: string) {
    super("NAO_ENCONTRADO", mensagem);
    this.name = "ErroNaoEncontrado";
  }
}

export class ErroConflito extends ErroAplicacao {
  constructor(mensagem: string) {
    super("CONFLITO", mensagem);
    this.name = "ErroConflito";
  }
}

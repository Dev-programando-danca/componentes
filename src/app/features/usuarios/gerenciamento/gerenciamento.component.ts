import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { HttpErrorResponse } from "@angular/common/http";
import { timeout } from "rxjs";
import { AuthService } from "../../../core/services/auth.service";
import { UsuarioService } from "../../../core/services/usuario.service";
import {
  Usuario,
  UsuarioCriacao,
  UsuarioEdicao,
} from "../../../core/models/usuario.model";
import { ROLES, UserRole } from "../../../core/models/auth.model";

interface FormUsuario extends UsuarioEdicao {
  senha: string;
}
@Component({
  selector: "app-gerenciamento-usuarios",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./gerenciamento.component.html",
})
export class GerenciamentoComponent implements OnInit {
  private readonly service = inject(UsuarioService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly auth = inject(AuthService);
  readonly roles = ROLES;
  usuarios: Usuario[] = [];
  carregando = true;
  ocupada = false;
  erro = "";
  sucesso = "";
  filtro = "";
  tipoFiltro = "TODOS";
  editando: number | null = null;
  form: FormUsuario = this.vazio();
  senhaTemporaria = "";
  senhaUsuario: Usuario | null = null;
  get filtrados() {
    const termo = this.filtro.toLocaleLowerCase("pt-BR").trim();
    return this.usuarios.filter(
      (u) =>
        (this.tipoFiltro === "TODOS" || u.tipo === this.tipoFiltro) &&
        (!termo ||
          `${u.nome} ${u.email} ${u.id}`
            .toLocaleLowerCase("pt-BR")
            .includes(termo)),
    );
  }
  ngOnInit() {
    this.carregar();
  }
  carregar() {
    this.carregando = true;
    this.erro = "";
    this.service
      .listar()
      .pipe(timeout(15000))
      .subscribe({
        next: (d) => {
          this.usuarios = d;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (e) => {
          this.erro = this.mensagem(e);
          this.carregando = false;
          this.cdr.markForCheck();
        },
      });
  }
  vazio(): FormUsuario {
    return {
      nome: "",
      cpf: null,
      tipo: "PARTICIPANTE",
      email: "",
      clienteId: null,
      bairro: null,
      cidade: null,
      estado: null,
      pais: null,
      faixaEtaria: null,
      permissaoCliente: null,
      permissaoEquipe: null,
      permissaoParticipante: null,
      senha: "",
    };
  }
  novo() {
    this.editando = null;
    this.form = this.vazio();
    this.erro = "";
    this.sucesso = "";
  }
  editar(u: Usuario) {
    this.editando = u.id;
    this.form = {
      nome: u.nome,
      cpf: u.cpf,
      tipo: u.tipo,
      email: u.email,
      clienteId: u.clienteId,
      bairro: u.bairro,
      cidade: u.cidade,
      estado: u.estado,
      pais: u.pais,
      faixaEtaria: u.faixaEtaria,
      permissaoCliente: u.permissaoCliente,
      permissaoEquipe: u.permissaoEquipe,
      permissaoParticipante: u.permissaoParticipante,
      senha: "",
    };
    this.erro = "";
    this.sucesso = "";
  }
  salvar() {
    if (this.ocupada) return;
    this.erro = "";
    this.sucesso = "";
    if (this.form.tipo === "CLIENTE" && !this.form.clienteId) {
      this.erro = "Informe o ID da empresa para o perfil CLIENTE.";
      return;
    }
    if (this.editando === null && this.form.senha.length < 12) {
      this.erro = "A senha inicial deve ter pelo menos 12 caracteres.";
      return;
    }
    this.ocupada = true;
    const { senha, ...dados } = this.form;
    const pedido =
      this.editando === null
        ? this.service.cadastrar({ ...dados, senha } as UsuarioCriacao)
        : this.service.atualizar(this.editando, dados);
    pedido.subscribe({
      next: (u) => {
        this.sucesso =
          this.editando === null
            ? "Usuário cadastrado."
            : "Usuário atualizado.";
        this.editando = u.id;
        this.ocupada = false;
        this.cdr.markForCheck();
        this.service.listar().subscribe({
          next: (rows) => {
            this.usuarios = rows;
            this.cdr.markForCheck();
          },
          error: (e) => {
            this.erro = this.mensagem(e);
            this.cdr.markForCheck();
          },
        });
      },
      error: (e) => {
        this.erro = this.mensagem(e);
        this.ocupada = false;
        this.cdr.markForCheck();
      },
    });
  }
  mudarStatus(u: Usuario) {
    if (
      this.ocupada ||
      (u.id === this.auth.session()?.usuarioId && u.status === 1)
    )
      return;
    const status = u.status === 0 ? 1 : 0;
    this.ocupada = true;
    this.erro = "";
    this.sucesso = "";
    this.service.alterarStatus(u.id, status).subscribe({
      next: (atual) => {
        this.usuarios = this.usuarios.map((x) => (x.id === u.id ? atual : x));
        this.ocupada = false;
        this.sucesso = "Status alterado.";
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.ocupada = false;
        this.erro = this.mensagem(e);
        this.cdr.markForCheck();
      },
    });
  }
  excluir(u: Usuario) {
    if (this.ocupada || u.id === this.auth.session()?.usuarioId) return;
    if (!window.confirm(`Excluir logicamente o usuário ${u.nome}?`)) return;
    this.ocupada = true;
    this.erro = "";
    this.sucesso = "";
    this.service.excluir(u.id).subscribe({
      next: () => {
        this.usuarios = this.usuarios.filter((x) => x.id !== u.id);
        if (this.editando === u.id) this.novo();
        this.sucesso = "Usuário excluído logicamente.";
        this.ocupada = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.ocupada = false;
        this.erro = this.mensagem(e);
        this.cdr.markForCheck();
      },
    });
  }
  redefinirSenha() {
    if (!this.senhaUsuario || this.senhaTemporaria.length < 12) return;
    this.ocupada = true;
    this.erro = "";
    this.sucesso = "";
    const usuario = this.senhaUsuario;
    this.service.redefinirSenha(usuario.id, this.senhaTemporaria).subscribe({
      next: () => {
        this.ocupada = false;
        this.senhaUsuario = null;
        this.senhaTemporaria = "";
        this.sucesso = `Senha de ${usuario.nome} atualizada.`;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.ocupada = false;
        this.erro = this.mensagem(e);
        this.cdr.markForCheck();
      },
    });
  }
  private mensagem(e: unknown) {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 409) return "E-mail já cadastrado.";
      if (e.status === 403) return "Você não tem permissão para esta operação.";
      if (e.status === 400)
        return "Dados inválidos. Confira campos, permissões e vínculo com empresa.";
      if (e.status === 0) return "Não foi possível conectar ao backend.";
    }
    if (e instanceof Error && e.name === "TimeoutError")
      return "O servidor demorou mais de 15 segundos para responder.";
    return "Não foi possível completar a operação.";
  }
}

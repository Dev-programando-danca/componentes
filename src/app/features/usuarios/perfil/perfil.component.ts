import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { HttpErrorResponse } from "@angular/common/http";
import { timeout } from "rxjs";
import { AuthService } from "../../../core/services/auth.service";
import { UsuarioService } from "../../../core/services/usuario.service";
import { Perfil, PerfilEdicao } from "../../../core/models/usuario.model";

@Component({
  selector: "app-perfil",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./perfil.component.html",
})
export class PerfilComponent implements OnInit {
  private readonly usuarios = inject(UsuarioService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly auth = inject(AuthService);
  perfil: Perfil | null = null;
  form: PerfilEdicao = {
    nome: "",
    email: "",
    cpf: null,
    bairro: null,
    cidade: null,
    estado: null,
    pais: null,
    faixaEtaria: null,
  };
  senhaAtual = "";
  novaSenha = "";
  repeticaoSenha = "";
  carregando = true;
  salvando = false;
  trocandoSenha = false;
  sucesso = "";
  erro = "";
  sucessoSenha = "";
  erroSenha = "";
  ngOnInit() {
    this.usuarios
      .meuPerfil()
      .pipe(timeout(15000))
      .subscribe({
        next: (p) => {
          this.perfil = p;
          this.form = {
            nome: p.nome,
            email: p.email,
            cpf: p.cpf,
            bairro: p.bairro,
            cidade: p.cidade,
            estado: p.estado,
            pais: p.pais,
            faixaEtaria: p.faixaEtaria,
          };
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
  salvar() {
    if (!this.form.nome.trim() || !this.form.email.trim() || this.salvando)
      return;
    this.erro = "";
    this.sucesso = "";
    this.salvando = true;
    this.usuarios.salvarPerfil(this.form).subscribe({
      next: (p) => {
        this.perfil = p;
        this.sucesso = "Perfil atualizado com sucesso.";
        this.salvando = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.erro = this.mensagem(e);
        this.salvando = false;
        this.cdr.markForCheck();
      },
    });
  }
  trocarSenha() {
    this.erroSenha = "";
    this.sucessoSenha = "";
    if (this.novaSenha.length < 12) {
      this.erroSenha = "A nova senha deve ter no mínimo 12 caracteres.";
      return;
    }
    if (this.novaSenha !== this.repeticaoSenha) {
      this.erroSenha = "As senhas não conferem.";
      return;
    }
    this.trocandoSenha = true;
    this.usuarios.alterarMinhaSenha(this.senhaAtual, this.novaSenha).subscribe({
      next: () => {
        this.sucessoSenha = "Senha alterada.";
        this.senhaAtual = "";
        this.novaSenha = "";
        this.repeticaoSenha = "";
        this.trocandoSenha = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.erroSenha = this.mensagem(e);
        this.trocandoSenha = false;
        this.cdr.markForCheck();
      },
    });
  }
  private mensagem(e: unknown) {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 409) return "Este e-mail já está cadastrado.";
      if (e.status === 400) return "Verifique os dados e a senha atual.";
      if (e.status === 0) return "Não foi possível conectar ao servidor.";
    }
    if (e instanceof Error && e.name === "TimeoutError")
      return "O servidor demorou para responder. Verifique a aba Rede (Network) do navegador.";
    return "Não foi possível concluir a operação.";
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ReceitaServices } from '../../../core/services/receita-services';
import { ActivatedRoute, Router } from '@angular/router';
import { receitaModel } from '../../../core/services/models/receitaModel';

@Component({
  selector: 'app-receita-form',
  imports: [ReactiveFormsModule],
  templateUrl: './receita-form.html',
  styleUrl: './receita-form.css',
})
export class ReceitaForm implements OnInit {

  private receitaService = inject(ReceitaServices);
  private route = inject(ActivatedRoute);
  private router = inject(Router)
  selectedFile: File | null = null;
  id: any
  isEditMode = signal(true)

  receitaForm = new FormGroup({
    titulo: new FormControl(),
    categoria: new FormControl(),
    ingredientes_principais: new FormControl(),
    tempo_preparo: new FormControl(),
    dificuldade: new FormControl(),
  });

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    console.log(this.id)

    if (this.id) {
    this.receitaService.getById(this.id).subscribe({
      next: (res: any) => {
        console.log(res);

        this.receitaForm.patchValue({
          titulo: res.titulo,
          categoria: res.categoria,
          ingredientes_principais: res.ingredientes_principais,
          tempo_preparo: res.tempo_preparo,
          dificuldade: res.dificuldade,
        });
      },
    });
  }
}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  onSubmit(): void {
    const values = this.receitaForm.getRawValue();

    const formData = new FormData();
    formData.append('titulo', values.titulo ?? '');
    formData.append('categoria', values.categoria ?? '');
    formData.append('ingredientes_principais', values.ingredientes_principais);
    formData.append('tempo_preparo', values.tempo_preparo ?? '');
    formData.append('dificuldade', values.dificuldade ?? '');

    if (this.selectedFile) {
      formData.append('imagem', this.selectedFile);
    }

    if(this.id){
    this.receitaService.update(formData, this.id).subscribe({
      next: () => {
        alert('Receita criada com sucesso!');
        this.router.navigate(['/admin/admin']);
      },
      error: () => {
        alert('Erro ao criar receita.');
      }
    });
  } else {
      this.receitaService.create(formData).subscribe({
      next: () => {
        alert('Receita criada com sucesso!');
        this.router.navigate(['/admin/admin']);
      },
      error: () => {
        alert('Erro ao criar receita.');
      }
    });
  }
}
}
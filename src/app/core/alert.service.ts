import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon, SweetAlertOptions } from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  constructor() {}

  //   Alerta genérica
  show(icon: SweetAlertIcon, title: string, text?: string, options?: SweetAlertOptions) {
    const config: SweetAlertOptions = {
      icon,
      title,
      text,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      ...options
    };
    return Swal.fire(config);
  }

  success(title: string, text?: string) {
    return this.show('success', title, text);
  }

  error(title: string, text?: string) {
    return this.show('error', title, text);
  }

  warning(title: string, text?: string) {
    return this.show('warning', title, text);
  }

  info(title: string, text?: string) {
    return this.show('info', title, text);
  }

  //   Confirmación
  confirm(title: string, text: string, confirmText = 'Aceptar', cancelText = 'Cancelar') {
    const options: SweetAlertOptions = {
      icon: 'question',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      reverseButtons: true
    };
    return Swal.fire(options);
  }

  //   Input texto, número, email, etc. — SIN incluir 'file'
  async inputText(
    title: string,
    inputType: Exclude<SweetAlertOptions['input'], 'file'> = 'text',
    placeholder?: string
  ) {
    const options: SweetAlertOptions = {
      title,
      input: inputType,
      inputPlaceholder: placeholder,
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      inputValidator: (value: string) => {
        if (!value) return 'Por favor ingrese un valor';
        return null;
      }
    };
    return Swal.fire(options);
  }

  //   Input de archivo — tipado correctamente
  async inputFile(title: string) {
    const options: SweetAlertOptions & { input: 'file' } = {
      title,
      input: 'file',
      showCancelButton: true,
      confirmButtonText: 'Subir archivo',
      cancelButtonText: 'Cancelar',
      inputValidator: (file: File | FileList | null) => {
        if (!file) return 'Debe seleccionar un archivo';
        return null;
      }
    };
    return Swal.fire(options);
  }

  //   Cargando
  loading(title: string = 'Cargando...') {
    Swal.fire({
      title,
      didOpen: () => Swal.showLoading(),
      allowOutsideClick: false,
      showConfirmButton: false
    });
  }

  close() {
    Swal.close();
  }
}

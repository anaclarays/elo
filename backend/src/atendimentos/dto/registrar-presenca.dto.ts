import { IsIn } from 'class-validator';
import { PresencaAtendimento } from './create-atendimento.dto';

export class RegistrarPresencaDto {
  // null desfaz o registro, para corrigir uma marcação errada
  @IsIn([...Object.values(PresencaAtendimento), null], {
    message: 'presenca deve ser "presente", "falta" ou null',
  })
  presenca: PresencaAtendimento | null;
}

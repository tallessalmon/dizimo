import { IsHexColor } from 'class-validator';

export class CreateThemeDto {
  @IsHexColor() primary: string;
  @IsHexColor() secundary: string;
  @IsHexColor() siderBg: string;
  @IsHexColor() subMenuItemBg: string;
  @IsHexColor() darkItemBg: string;
  @IsHexColor() darkSubMenuItemBg: string;
}

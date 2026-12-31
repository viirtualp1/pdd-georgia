export type OfficerPose = 'up' | 'side' | 'forward';
export type OfficerSide = 'chest' | 'left' | 'back' | 'right';
export type Permission = 'stop' | 'right' | 'straight-right' | 'any';

export const POSE_NAMES: Record<OfficerPose, string> = {
  up: 'Вверх',
  side: 'В стороны',
  forward: 'Вперёд'
};

export const SIDE_NAMES: Record<OfficerSide, string> = {
  chest: 'Он стоит к тебе грудью',
  left: 'Ты со стороны его левого бока',
  back: 'Он стоит к тебе спиной',
  right: 'Ты со стороны его правого бока'
};

export const PERMISSION_NAMES: Record<Permission, string> = {
  'stop': 'Стой',
  'right': 'Только направо',
  'straight-right': 'Прямо и направо',
  'any': 'Во все стороны'
};

export const POSE_RULES: Record<OfficerPose, string> = {
  up: 'Поднятая рука закрывает движение со всех сторон.',
  side: 'Грудь и спина закрывают путь, с боков можно прямо и направо. Опущенные руки значат то же самое.',
  forward: 'Левый бок открыт полностью, со стороны груди только направо, справа и сзади стой.'
};

// Law of Georgia on road traffic, article 30, for vehicles other than trams.
const PERMISSIONS: Record<OfficerPose, Partial<Record<OfficerSide, Permission>>> = {
  up: {},
  side: { left: 'straight-right', right: 'straight-right' },
  forward: { left: 'any', chest: 'right' }
};

export function getPermission (pose: OfficerPose, side: OfficerSide): Permission {
  return PERMISSIONS[pose][side] ?? 'stop';
}

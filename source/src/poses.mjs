// Off-axis projection. The third and fourth components of the camera setup
// (lateral and vertical displacements) recover the framing of the handheld views.
// Units are radians and metres. Keep the two straight views centred on the badges.
export const walkaround=[
  ['right-front', 'Front right', -.708502, .180226, 3.74293, [ .57885,-.40225], [-.57,1.00,1.98]],
  ['right-rear', 'Rear right', -2.413139, .128589, 3.57832, [-.71878,-.19593], [-.62,1.19,-2.06]],
  ['rear', 'Rear', Math.PI, .087101, 4.11791, [0,-.00518], [0,1.18,-2.32]],
  ['left-front', 'Front left', .714725, .179583, 3.89250, [-.59369,-.43372], [.57,1.00,1.98]],
  ['left-rear', 'Rear left', 2.498214, .132101, 3.75358, [ .68077,-.20058], [.62,1.19,-2.06]],
  ['front', 'Front', 0, .144317, 4.17002, [0,-.15035], [0,1.03,2.26]],
  ['right-side', 'Right side', -Math.PI/2, .065, 13.5, [0,0], [-.89,.95,0]],
  ['left-side', 'Left side', Math.PI/2, .065, 13.5, [0,0], [.89,.95,0]]
]

import { library, config } from '@fortawesome/fontawesome-svg-core'
import { faInstagram, faLinkedin, faSquareFacebook } from '@fortawesome/free-brands-svg-icons'
import { faSun, faEye, faEyeSlash, faCalendar, faSquare, faIdCard } from '@fortawesome/free-regular-svg-icons'
import {
  faArrowUpRightFromSquare,
  faBars,
  faDownload,
  faGlobe,
  faLocationDot,
  faMoon,
  faSignOutAlt,
  faGaugeSimpleHigh,
  faRotateLeft,
  faFloppyDisk,
  faCheckSquare,
  faChevronLeft,
  faChevronRight,
  faPlus,
  faTrashAlt,
  faXmark
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

// This is important, we are going to let Nuxt.js worry about the CSS
config.autoAddCss = false

// Brand icons
library.add(faSquareFacebook, faInstagram, faLinkedin)
// Regular icons
library.add(faSun, faEye, faEyeSlash, faCalendar, faSquare, faIdCard)
// Solid icons
library.add(
  faArrowUpRightFromSquare,
  faDownload,
  faGlobe,
  faLocationDot,
  faMoon,
  faBars,
  faSignOutAlt,
  faGaugeSimpleHigh,
  faRotateLeft,
  faFloppyDisk,
  faCheckSquare,
  faChevronLeft,
  faChevronRight,
  faPlus,
  faTrashAlt,
  faXmark
)

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('fa-icon', FontAwesomeIcon)
})

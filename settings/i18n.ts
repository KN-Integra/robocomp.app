import type { LocalizedValue } from '~/helpers/i18n'

export const UI_TRANSLATIONS = {
  meta: {
    siteName: {
      pl: 'Festiwal Robotyki ROBOCOMP',
      en: 'ROBOCOMP Robotics Festival'
    },
    homeTitle: {
      pl: 'Festiwal Robotyki ROBOCOMP',
      en: 'ROBOCOMP Robotics Festival'
    },
    archiveTitle: {
      pl: 'Archiwum Festiwalu Robotyki ROBOCOMP',
      en: 'ROBOCOMP Robotics Festival Archive'
    },
    siteDescription: {
      pl: 'Festiwal robotyki ROBOCOMP to inicjatywa Koła Naukowego Integra. Główną atrakcją będą zawody robotów oraz pokazy firm związanych z robotyką, automatyką i elektroniką.',
      en: 'ROBOCOMP Robotics Festival is an initiative of the Integra Student Research Club. The main attractions are robotics competitions and showcases by companies specializing in robotics, automation, and electronics.'
    }
  },
  header: {
    homeAria: {
      pl: 'ROBOCOMP - Strona główna',
      en: 'ROBOCOMP - Home page'
    },
    navAria: {
      pl: 'Główna nawigacja',
      en: 'Main navigation'
    },
    langAria: {
      pl: 'Wybór języka',
      en: 'Language selection'
    },
    openMenuAria: {
      pl: 'Otwórz menu nawigacji',
      en: 'Open navigation menu'
    },
    nav: {
      about: {
        pl: 'O\xA0Nas',
        en: 'About\xA0Us'
      },
      agenda: {
        pl: 'Harmonogram',
        en: 'Schedule'
      },
      partners: {
        pl: 'Partnerzy',
        en: 'Partners'
      },
      contact: {
        pl: 'Kontakt',
        en: 'Contact'
      },
      regulations: {
        pl: 'Regulaminy',
        en: 'Regulations'
      },
      registration: {
        pl: 'Rejestracja',
        en: 'Registration'
      }
    }
  },
  footer: {
    navAria: {
      pl: 'Nawigacja w stopce',
      en: 'Footer navigation'
    },
    about: {
      pl: 'O nas',
      en: 'About us'
    },
    regulations: {
      pl: 'Regulamin',
      en: 'Regulations'
    },
    contact: {
      pl: 'Kontakt',
      en: 'Contact'
    },
    adminPanel: {
      pl: 'Panel admina',
      en: 'Admin panel'
    }
  },
  hero: {
    cta: {
      pl: 'Dołącz do nas',
      en: 'Join us'
    },
    fallbackDescription: {
      pl: 'Festiwal robotyki ROBOCOMP to inicjatywa Koła Naukowego Integra. Główną atrakcją będą zawody robotów oraz pokazy firm związanych z robotyką, automatyką i elektroniką.',
      en: 'ROBOCOMP Robotics Festival is an initiative of the Integra Student Research Club. The main attractions are robotics competitions and showcases by companies specializing in robotics, automation, and electronics.'
    },
    aghAria: {
      pl: 'Akademia Górniczo-Hutnicza',
      en: 'AGH University of Krakow'
    },
    integraAria: {
      pl: 'Koło Naukowe Integra',
      en: 'Integra Student Research Club'
    },
    countdownAria: {
      pl: 'Odliczanie do wydarzenia',
      en: 'Countdown to the event'
    },
    untilEvent: {
      pl: 'Do wydarzenia',
      en: 'Until the event'
    },
    days: {
      pl: 'DNI',
      en: 'DAYS'
    },
    hours: {
      pl: 'GODZ',
      en: 'HRS'
    },
    minutes: {
      pl: 'MIN',
      en: 'MIN'
    },
    seconds: {
      pl: 'SEK',
      en: 'SEC'
    }
  },
  countdownComponent: {
    prefix: {
      pl: 'Czas do wydarzenia:',
      en: 'Time until the event:'
    }
  },
  bigFooter: {
    organizers: {
      pl: 'Organizatorzy',
      en: 'Organizers'
    },
    loading: {
      pl: 'Ładowanie...',
      en: 'Loading...'
    },
    orgs: {
      aghSr: {
        pl: 'Akademia Górniczo-Hutnicza',
        en: 'AGH University of Krakow'
      },
      aghLine1: {
        pl: 'Akademia',
        en: 'AGH University'
      },
      aghLine2: {
        pl: 'Górniczo-Hutnicza',
        en: 'of Krakow'
      },
      weaiibSr: {
        pl: 'Wydział Elektrotechniki, Automatyki, Informatyki i Inżynierii Biomedycznej',
        en: 'Faculty of Electrical Engineering, Automatics, Computer Science and Biomedical Engineering'
      },
      weaiibTitle: {
        pl: 'Wydział',
        en: 'Faculty of'
      },
      weaiibLine1: {
        pl: 'Elektrotechniki,',
        en: 'Electrical Engineering,'
      },
      weaiibLine2: {
        pl: 'Automatyki, Informatyki',
        en: 'Automatics, Computer Science'
      },
      weaiibLine3: {
        pl: 'i Inżynierii Biomedycznej',
        en: 'and Biomedical Engineering'
      },
      kairSr: {
        pl: 'Katedra Automatyki i Robotyki',
        en: 'Department of Automatic Control and Robotics'
      },
      kairTitle: {
        pl: 'Katedra',
        en: 'Department of'
      },
      kairName: {
        pl: 'Automatyki i Robotyki',
        en: 'Automatic Control and Robotics'
      },
      integraSr: {
        pl: 'Koło Naukowe INTEGRA',
        en: 'Integra Student Research Club'
      },
      integraTitle: {
        pl: 'Koło Naukowe',
        en: 'Student Research Club'
      },
      integraName: {
        pl: 'INTEGRA',
        en: 'INTEGRA'
      },
      inuniName: {
        pl: 'Fundacja InUnI',
        en: 'InUnI Foundation'
      },
      droneName: {
        pl: 'AGH Drone Engineering',
        en: 'AGH Drone Engineering'
      },
      prgName: {
        pl: 'Polish Robotics Group',
        en: 'Polish Robotics Group'
      }
    },
    partnerTypes: {
      gold: {
        pl: 'Złoci Partnerzy',
        en: 'Gold Partners'
      },
      silver: {
        pl: 'Srebrni Partnerzy',
        en: 'Silver Partners'
      },
      bronze: {
        pl: 'Brązowi Partnerzy',
        en: 'Bronze Partners'
      },
      medical: {
        pl: 'Opieka Medyczna',
        en: 'Medical Care'
      },
      media: {
        pl: 'Patroni Medialni',
        en: 'Media Patrons'
      },
      honorary: {
        pl: 'Patronat Honorowy',
        en: 'Honorary Patronage'
      },
      cultural: {
        pl: 'Patronat Kulturalny',
        en: 'Cultural Patronage'
      },
      support: {
        pl: 'Wsparcie Wydarzenia',
        en: 'Event Support'
      }
    }
  },
  toc: {
    title: {
      pl: 'Spis treści',
      en: 'Table of contents'
    }
  },
  slots: {
    emptyDoc: {
      pl: 'Szablon jest pusty',
      en: 'Template is empty'
    },
    notFound: {
      pl: 'Strona nie została znaleziona.',
      en: 'Page not found.'
    }
  },
  carousel: {
    previous: {
      pl: 'Poprzedni',
      en: 'Previous'
    },
    next: {
      pl: 'Następny',
      en: 'Next'
    }
  },
  articles: {
    fetchError: {
      pl: 'Wystąpił błąd podczas pobierania artykułów. Spróbuj ponownie później.',
      en: 'An error occurred while loading articles. Please try again later.'
    },
    tags: {
      pl: 'Tagi:',
      en: 'Tags:'
    },
    lastModified: {
      pl: 'Ostatnia modyfikacja:',
      en: 'Last modified:'
    }
  },
  widgets: {
    loading: {
      pl: 'Ładowanie...',
      en: 'Loading...'
    },
    teamsRobotsHeading: {
      pl: 'Roboty:',
      en: 'Robots:'
    },
    stats: {
      totalTeams: {
        pl: 'Ilość Zespołów',
        en: 'Number of Teams'
      },
      totalParticipants: {
        pl: 'Ilość Zawodników',
        en: 'Number of Participants'
      },
      totalRobots: {
        pl: 'Ilość Robotów',
        en: 'Number of Robots'
      },
      avgParticipants: {
        pl: 'Średnia Ilość Zawodników',
        en: 'Average Participants'
      },
      avgRobots: {
        pl: 'Średnia Ilość Robotów',
        en: 'Average Robots'
      }
    },
    gallery: {
      edition: {
        pl: 'Edycja {name}',
        en: 'Edition {name}'
      },
      facebookGallery: {
        pl: 'Galeria na Facebooku',
        en: 'Facebook Gallery'
      }
    },
    charts: {
      robotsCount: {
        pl: 'Ilość robotów: {count}',
        en: 'Number of robots: {count}'
      },
      duration: {
        pl: 'Czas trwania {hours}:{minutes} h',
        en: 'Duration {hours}:{minutes} h'
      },
      start: {
        pl: 'Start: {time}',
        en: 'Start: {time}'
      },
      end: {
        pl: 'Koniec: {time}',
        en: 'End: {time}'
      },
      scheduleTypes: {
        eliminations: {
          pl: 'Eliminacje',
          en: 'Eliminations'
        },
        calibration: {
          pl: 'Kalibracja',
          en: 'Calibration'
        },
        presentations: {
          pl: 'Prezentacje',
          en: 'Presentations'
        },
        finals: {
          pl: 'Finał',
          en: 'Finals'
        },
        organizational: {
          pl: 'Organizacyjne',
          en: 'Organizational'
        }
      }
    }
  },
  registration: {
    pageTitle: {
      pl: 'Rejestracja - Festiwal Robotyki ROBOCOMP',
      en: 'Registration - ROBOCOMP Robotics Festival'
    },
    heading: {
      pl: 'Formularz rejestracyjny',
      en: 'Registration Form'
    },
    closedHeading: {
      pl: 'Rejestracja została zakończona',
      en: 'Registration is closed'
    },
    closedBody: {
      pl: 'Rejestracja na Festiwal Robotyki ROBOCOMP została zakończona. Dziękujemy za zainteresowanie i zapraszamy do udziału w przyszłych edycjach!',
      en: 'Registration for the ROBOCOMP Robotics Festival has closed. Thank you for your interest and we look forward to seeing you in future editions!'
    },
    openUntilPrefix: {
      pl: 'Rejestracja jest otwarta do',
      en: 'Registration is open until'
    },
    tshirtNotice: {
      pl: 'Osoby zarejestrowane po {date} z przyczyn technicznych nie dostaną koszulek',
      en: 'Due to technical reasons, participants registered after {date} will not receive T-shirts'
    },
    teamNameLabel: {
      pl: 'Nazwa zespołu',
      en: 'Team name'
    },
    teamNamePlaceholder: {
      pl: 'Nazwa zespołu',
      en: 'Team name'
    },
    captainHeading: {
      pl: 'Kapitan',
      en: 'Captain'
    },
    firstNamePlaceholder: {
      pl: 'Imię',
      en: 'First name'
    },
    lastNamePlaceholder: {
      pl: 'Nazwisko',
      en: 'Last name'
    },
    selectSizePlaceholder: {
      pl: 'Wybierz rozmiar',
      en: 'Select size'
    },
    emailPlaceholder: {
      pl: 'Adres e-mail',
      en: 'E-mail address'
    },
    phonePlaceholder: {
      pl: 'Telefon',
      en: 'Phone'
    },
    addressHeading: {
      pl: 'Adres zamieszkania',
      en: 'Home address'
    },
    streetPlaceholder: {
      pl: 'Ulica i numer',
      en: 'Street and number'
    },
    postalCodePlaceholder: {
      pl: 'Kod pocztowy',
      en: 'Postal code'
    },
    cityPlaceholder: {
      pl: 'Miejscowość',
      en: 'City'
    },
    selectCountryPlaceholder: {
      pl: 'Wybierz kraj',
      en: 'Select country'
    },
    participantsHeading: {
      pl: 'Zawodnicy ({count} z {max} możliwych)',
      en: 'Participants ({count} of {max} max)'
    },
    addParticipant: {
      pl: 'Dodaj zawodnika',
      en: 'Add participant'
    },
    selectShirtSizePlaceholder: {
      pl: 'Wybierz rozmiar koszulki',
      en: 'Select T-shirt size'
    },
    removeButton: {
      pl: 'Usuń',
      en: 'Remove'
    },
    robotsHeading: {
      pl: 'Roboty ({count} z {max} możliwych)',
      en: 'Robots ({count} of {max} max)'
    },
    addRobot: {
      pl: 'Dodaj robota',
      en: 'Add robot'
    },
    robotNamePlaceholder: {
      pl: 'Nazwa robota',
      en: 'Robot name'
    },
    selectCategoryPlaceholder: {
      pl: 'Wybierz kategorię',
      en: 'Select category'
    },
    agreePrivacyLabel: {
      pl: 'Wyrażam zgodę na przetwarzanie danych osobowych',
      en: 'I consent to the processing of personal data'
    },
    agreeTermsLabel: {
      pl: 'Akceptuję regulamin zawodów',
      en: 'I accept the competition regulations'
    },
    submitButton: {
      pl: 'Zarejestruj zespół',
      en: 'Register team'
    },
    alerts: {
      minOneRobot: {
        pl: 'Proszę dodać co najmniej jednego robota',
        en: 'Please add at least one robot'
      },
      submitError: {
        pl: 'Wystąpił błąd przy wysyłaniu formularza.',
        en: 'An error occurred while submitting the form.'
      }
    },
    validation: {
      teamNameRequired: {
        pl: 'Podaj nazwę drużyny.',
        en: 'Please enter a team name.'
      },
      teamNameTooLong: {
        pl: 'Nazwa musi mieć długość mniejszą niż 50 liter.',
        en: 'Team name must be shorter than 50 characters.'
      },
      teamNameTaken: {
        pl: 'Ta nazwa jest już zajęta.',
        en: 'This team name is already taken.'
      },
      teamNameCheckError: {
        pl: 'Błąd połączenia z serwerem.',
        en: 'Server connection error.'
      },
      captainFirstName: {
        pl: 'Podaj imię kapitana',
        en: "Please enter the captain's first name"
      },
      captainLastName: {
        pl: 'Podaj nazwisko kapitana',
        en: "Please enter the captain's last name"
      },
      captainEmail: {
        pl: 'Podaj adres e-mail kapitana',
        en: "Please enter the captain's e-mail address"
      },
      captainPhone: {
        pl: 'Podaj numer telefonu kapitana',
        en: "Please enter the captain's phone number"
      },
      captainStreet: {
        pl: 'Podaj ulicę kapitana',
        en: "Please enter the captain's street"
      },
      captainPostalCode: {
        pl: 'Podaj kod pocztowy kapitana',
        en: "Please enter the captain's postal code"
      },
      captainCity: {
        pl: 'Podaj miasto kapitana',
        en: "Please enter the captain's city"
      },
      captainCountry: {
        pl: 'Podaj kraj pochodzenia kapitana',
        en: "Please select the captain's country"
      },
      captainShirt: {
        pl: 'Podaj rozmiar koszulki kapitana',
        en: "Please select the captain's T-shirt size"
      },
      participantFirstName: {
        pl: 'Podaj imię zawodnika',
        en: "Please enter the participant's first name"
      },
      participantLastName: {
        pl: 'Podaj nazwisko zawodnika',
        en: "Please enter the participant's last name"
      },
      participantShirt: {
        pl: 'Podaj rozmiar koszulki zawodnika',
        en: "Please select the participant's T-shirt size"
      },
      robotName: {
        pl: 'Podaj nazwę robota',
        en: "Please enter the robot's name"
      },
      robotCategory: {
        pl: 'Wybierz kategorię robota',
        en: "Please select the robot's category"
      },
      agreePrivacy: {
        pl: 'Musisz wyrazić zgodę na przetwarzanie danych osobowych',
        en: 'You must consent to the processing of personal data'
      },
      agreeTerms: {
        pl: 'Musisz zaakceptować regulamin zawodów',
        en: 'You must accept the competition regulations'
      }
    },
    finish: {
      pageTitle: {
        pl: 'Status rejestracji - Festiwal Robotyki ROBOCOMP',
        en: 'Registration Status - ROBOCOMP Robotics Festival'
      },
      successTitle: {
        pl: 'Wszystko się udało',
        en: 'Registration successful'
      },
      successTeamPrefix: {
        pl: 'Otrzymaliśmy Twoje zgłoszenie drużyny',
        en: 'We have received the registration for team'
      },
      successEmailInfo: {
        pl: 'Zaraz zostanie wysłany e-mail potwierdzający.',
        en: 'A confirmation e-mail will be sent shortly.'
      },
      errorTitle: {
        pl: 'Wystąpił niespotykany problem',
        en: 'An unexpected error occurred'
      },
      errorBody: {
        pl: 'Proszę spróbować jeszcze raz lub skontaktować się z nami mailowo.',
        en: 'Please try again or contact us via e-mail.'
      }
    }
  }
} as const satisfies Record<string, unknown>

export type TranslationLeaf = LocalizedValue

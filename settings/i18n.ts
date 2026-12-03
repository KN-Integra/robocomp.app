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
  partnersSection: {
    loading: {
      pl: 'Ładowanie...',
      en: 'Loading...'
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
  about: {
    socialAria: {
      pl: 'Media społecznościowe',
      en: 'Social media'
    },
    comingSoon: {
      pl: 'Wkrótce',
      en: 'Coming soon'
    },
    downloadRegulations: {
      pl: 'Pobierz regulamin',
      en: 'Download regulations'
    },
    viewRegulations: {
      pl: 'Zobacz regulaminy',
      en: 'View regulations'
    },
    editionSelectorAria: {
      pl: 'Wybierz edycję',
      en: 'Select edition'
    },
    editionLabel: {
      pl: 'Edycja {year}',
      en: 'Edition {year}'
    },
    statsUnavailable: {
      pl: 'Statystyki dla tej edycji są chwilowo niedostępne.',
      en: 'Statistics for this edition are currently unavailable.'
    },
    organizersAria: {
      pl: 'Organizatorzy Festiwalu Robotyki ROBOCOMP',
      en: 'ROBOCOMP Robotics Festival Organizers'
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
        pl: 'Średnia Ilość Zawodników na Drużynę',
        en: 'Average Participants per Team'
      },
      avgRobots: {
        pl: 'Średnia Ilość Robotów na Drużynę',
        en: 'Average Robots per Team'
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
  },
  mailbox: {
    formAria: {
      pl: 'Formularz kontaktowy',
      en: 'Contact form'
    },
    nameLabel: {
      pl: 'Imię i nazwisko',
      en: 'Full name'
    },
    namePlaceholder: {
      pl: 'Jan Kowalski',
      en: 'John Doe'
    },
    emailLabel: {
      pl: 'Adres e-mail',
      en: 'E-mail address'
    },
    emailPlaceholder: {
      pl: 'jan.kowalski@example.com',
      en: 'john.doe@example.com'
    },
    subjectLabel: {
      pl: 'Tytuł',
      en: 'Subject'
    },
    subjectPlaceholder: {
      pl: 'Pytanie o zawody ROBOCOMP',
      en: 'Question about ROBOCOMP'
    },
    messageLabel: {
      pl: 'Treść',
      en: 'Message'
    },
    messagePlaceholder: {
      pl: 'Napisz swoją wiadomość...',
      en: 'Write your message...'
    },
    submitButton: {
      pl: 'Wyślij wiadomość',
      en: 'Send message'
    },
    submittingButton: {
      pl: 'Wysyłanie...',
      en: 'Sending...'
    },
    sendAnotherButton: {
      pl: 'Wyślij kolejną wiadomość',
      en: 'Send another message'
    },
    successTitle: {
      pl: 'Wiadomość została wysłana',
      en: 'Message sent'
    },
    successBody: {
      pl: 'Dziękujemy za kontakt. Wysłaliśmy potwierdzenie na Twój adres e-mail i odpowiemy najszybciej jak to możliwe.',
      en: 'Thank you for reaching out. We have sent a confirmation to your e-mail address and will reply as soon as possible.'
    },
    errors: {
      generic: {
        pl: 'Nie udało się wysłać wiadomości. Spróbuj ponownie później lub napisz bezpośrednio na adres e-mail.',
        en: 'Could not send your message. Please try again later or write directly to our e-mail address.'
      },
      rateLimited: {
        pl: 'Wysłano zbyt wiele wiadomości w krótkim czasie. Odczekaj chwilę i spróbuj ponownie.',
        en: 'Too many messages sent in a short time. Please wait a moment and try again.'
      },
      validationSummary: {
        pl: 'Sprawdź poprawność zaznaczonych pól formularza.',
        en: 'Please check the highlighted form fields.'
      },
      nameRequired: {
        pl: 'Podaj imię i nazwisko.',
        en: 'Please enter your full name.'
      },
      nameTooShort: {
        pl: 'Imię i nazwisko musi mieć co najmniej 2 znaki.',
        en: 'Full name must be at least 2 characters long.'
      },
      nameTooLong: {
        pl: 'Imię i nazwisko może mieć maksymalnie 100 znaków.',
        en: 'Full name may be at most 100 characters long.'
      },
      nameInvalidChars: {
        pl: 'Imię i nazwisko zawiera niedozwolone znaki.',
        en: 'Full name contains invalid characters.'
      },
      emailRequired: {
        pl: 'Podaj adres e-mail.',
        en: 'Please enter your e-mail address.'
      },
      emailInvalid: {
        pl: 'Podaj poprawny adres e-mail.',
        en: 'Please enter a valid e-mail address.'
      },
      subjectRequired: {
        pl: 'Podaj tytuł wiadomości.',
        en: 'Please enter a subject.'
      },
      subjectTooShort: {
        pl: 'Tytuł musi mieć co najmniej 3 znaki.',
        en: 'Subject must be at least 3 characters long.'
      },
      subjectTooLong: {
        pl: 'Tytuł może mieć maksymalnie 150 znaków.',
        en: 'Subject may be at most 150 characters long.'
      },
      subjectInvalidChars: {
        pl: 'Tytuł zawiera niedozwolone znaki.',
        en: 'Subject contains invalid characters.'
      },
      messageRequired: {
        pl: 'Wpisz treść wiadomości.',
        en: 'Please enter your message.'
      },
      messageTooShort: {
        pl: 'Treść wiadomości musi mieć co najmniej 10 znaków.',
        en: 'Message must be at least 10 characters long.'
      },
      messageTooLong: {
        pl: 'Treść wiadomości może mieć maksymalnie 5000 znaków.',
        en: 'Message may be at most 5000 characters long.'
      },
      messageInvalidChars: {
        pl: 'Treść wiadomości zawiera niedozwolone znaki sterujące.',
        en: 'Message contains invalid control characters.'
      }
    }
  },
  home: {
    eventInfo: {
      ariaLabel: {
        pl: 'Termin i miejsce wydarzenia',
        en: 'Event date and location'
      },
      whenLabel: {
        pl: 'Kiedy:',
        en: 'When:'
      },
      whereLabel: {
        pl: 'Gdzie:',
        en: 'Where:'
      }
    },
    organizerLogos: {
      ariaLabel: {
        pl: 'Instytucje organizujące wydarzenie',
        en: 'Organizing institutions'
      }
    }
  }
} as const satisfies Record<string, unknown>

export type TranslationLeaf = LocalizedValue

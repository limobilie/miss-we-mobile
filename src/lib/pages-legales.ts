/**
 * Pages légales, affichées dans l'application (mêmes textes que le site).
 * FICHIER GÉNÉRÉ — ne pas modifier à la main : modifier la page du site (web/app/legal/…)
 * puis lancer « node scripts/pages-legales-mobile.mjs » dans le dossier web.
 */

/** Morceau de texte : [texte, en gras ?] */
export type Morceau = [string, boolean];
export type BlocLegal = { type: 'date' | 'h1' | 'h2' | 'p' | 'li'; texte: Morceau[] };
export type PageLegale = { cle: string; titre: string; blocs: BlocLegal[] };

export const PAGES_LEGALES: PageLegale[] = [
  {
    "cle": "mentions-legales",
    "titre": "Mentions Légales",
    "blocs": [
      {
        "type": "date",
        "texte": [
          [
            "Dernière mise à jour : 10 décembre 2026",
            false
          ]
        ]
      },
      {
        "type": "h1",
        "texte": [
          [
            "Mentions Légales",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Éditeur du site",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le site ",
            false
          ],
          [
            "MISS WÊ 2027",
            true
          ],
          [
            " est édité par :",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "TÉDIE ANGE ELIE",
            true
          ],
          [
            "\nPromoteur du projet MISS WÊ\nEntreprise : T-DIX HOLDING\nSiège : Abidjan, Côte d’Ivoire",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Téléphone : +225 07 87 02 65 18",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Email : misswe.ci@gmail.com",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Responsable de publication",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "TÉDIE ANGE ELIE",
            true
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Hébergement",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le site est hébergé par :",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Vercel Inc.",
            true
          ],
          [
            "\n340 S Lemon Ave #4133\nWalnut, CA 91789, USA\nSite web : https://vercel.com",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Propriété intellectuelle",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Tous les contenus du site (textes, images, vidéos, logo, concept MISS WÊ) sont protégés. Toute reproduction sans autorisation préalable est strictement interdite.",
            false
          ]
        ]
      }
    ]
  },
  {
    "cle": "cgu",
    "titre": "Conditions d’Utilisation",
    "blocs": [
      {
        "type": "date",
        "texte": [
          [
            "Dernière mise à jour : 10 décembre 2026",
            false
          ]
        ]
      },
      {
        "type": "h1",
        "texte": [
          [
            "Conditions Générales d’Utilisation (CGU)",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "1. Objet",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Les présentes CGU régissent l’utilisation du site ",
            false
          ],
          [
            "MISS WÊ 2027",
            true
          ],
          [
            ".",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "2. Accès au site",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le site est accessible à tout utilisateur disposant d’un accès internet.",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "MISS WÊ",
            true
          ],
          [
            " se réserve le droit de suspendre temporairement l’accès au site pour des raisons de maintenance ou de mise à jour.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "3. Utilisation des services",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "L’utilisateur s’engage à :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Fournir des informations exactes lors des inscriptions ou votes.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Ne pas perturber le bon fonctionnement du site.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Ne pas tenter de fraude ou de manipulation du système de vote.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "4. Compte utilisateur",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "L’utilisateur est seul responsable de la confidentialité de ses identifiants et de l’ensemble des actions réalisées depuis son compte.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "5. Responsabilité",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "MISS WÊ",
            true
          ],
          [
            " ne peut être tenue responsable des éventuelles erreurs techniques, interruptions de service ou pertes de données indépendantes de sa volonté.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "6. Modification",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Les présentes CGU peuvent être modifiées à tout moment pour s’adapter aux évolutions législatives ou techniques.",
            false
          ]
        ]
      }
    ]
  },
  {
    "cle": "confidentialite",
    "titre": "Confidentialité (RGPD)",
    "blocs": [
      {
        "type": "date",
        "texte": [
          [
            "Dernière mise à jour : 10 décembre 2026",
            false
          ]
        ]
      },
      {
        "type": "h1",
        "texte": [
          [
            "Politique de Confidentialité (RGPD)",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Données collectées",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Dans le cadre de l’organisation du concours, nous collectons les données suivantes :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Nom et prénoms",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Numéro de téléphone",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Adresse Email",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Photos et vidéos",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Informations personnelles nécessaires à l’inscription",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Finalité du traitement",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Les données sont collectées pour les objectifs suivants :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Gestion des inscriptions des candidates.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Organisation et bon déroulement du concours.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Communication officielle avec les participantes et le public.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Utilisation et Partage",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Vos données personnelles sont strictement confidentielles et ne sont pas vendues à des tiers. Elles ne sont partagées qu’avec les partenaires indispensables à l’organisation.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Vos Droits",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Conformément à la réglementation (RGPD), l’utilisateur peut :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Accéder à ses données personnelles.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Demander la modification d’informations inexactes.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Demander la suppression de ses données.",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Contact pour l’exercice des droits : ",
            false
          ],
          [
            "misswe.ci@gmail.com",
            true
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Sécurité",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Des mesures de sécurité techniques et organisationnelles sont mises en place pour protéger vos données contre tout accès non autorisé.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "Cookies",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le site peut utiliser des cookies pour améliorer l’expérience utilisateur et analyser le trafic de manière anonyme.",
            false
          ]
        ]
      }
    ]
  },
  {
    "cle": "participation",
    "titre": "Règlement Participation",
    "blocs": [
      {
        "type": "date",
        "texte": [
          [
            "Dernière mise à jour : 10 décembre 2026",
            false
          ]
        ]
      },
      {
        "type": "h1",
        "texte": [
          [
            "Conditions de Participation (CANDIDATES)",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "1. Éligibilité",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Pour être candidate officielle à ",
            false
          ],
          [
            "MISS WÊ 2027",
            true
          ],
          [
            ", il faut :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Être d’origine Wê (issue d’un village Wê, par au moins l’un des deux parents) ou comprendre la langue Wê.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Être de nationalité ivoirienne.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Avoir entre 18 et 28 ans au moment de l’inscription.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "2. Engagement",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "En soumettant sa candidature, la candidate s’engage à respecter scrupuleusement le règlement intérieur du concours, les horaires de présélection et les consignes du comité d’organisation.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "3. Droit à l’image",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Toute candidate autorise, à titre gracieux, l’utilisation de son image (photos, vidéos) par le comité ",
            false
          ],
          [
            "MISS WÊ",
            true
          ],
          [
            " pour les besoins de promotion, de communication et de diffusion liés au concours, sur tous supports (web, TV, presse, affichage).",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "4. Disqualification",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Toute fausse déclaration (âge, origine, situation matrimoniale), tout comportement inapproprié ou toute action portant atteinte à l’image du concours pourra entraîner une disqualification immédiate sans recours.",
            false
          ]
        ]
      }
    ]
  },
  {
    "cle": "paiement",
    "titre": "Conditions de Paiement",
    "blocs": [
      {
        "type": "date",
        "texte": [
          [
            "Dernière mise à jour : 10 décembre 2026",
            false
          ]
        ]
      },
      {
        "type": "h1",
        "texte": [
          [
            "Conditions de Paiement (VOTES)",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "1. Principe",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le vote pour les candidates du concours ",
            false
          ],
          [
            "MISS WÊ 2027",
            true
          ],
          [
            " se fait via un système de vote payant accessible sur le site.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "2. Moyens de paiement",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Nous acceptons les modes de paiement suivants :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Mobile Money (Orange, MTN, Moov, Wave)",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Cartes bancaires (Visa, Mastercard)",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Autres plateformes partenaires autorisées",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "3. Validation du vote",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Un vote est considéré comme valide et comptabilisé uniquement après la confirmation effective du paiement par l’opérateur financier.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "4. Politique de non-remboursement",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Conformément à la nature numérique du service, tous les paiements effectués pour les votes sont ",
            false
          ],
          [
            "non remboursables",
            true
          ],
          [
            ", sauf en cas d’erreur technique dûment prouvée et reconnue par le comité.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "5. Lutte contre la fraude",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Toute tentative de fraude, manipulation technique ou utilisation illicite de moyens de paiement entraînera :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "L’annulation immédiate des votes concernés.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "L’exclusion de la candidate bénéficiaire si sa complicité est établie.",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "Des poursuites éventuelles selon la loi en vigueur.",
            false
          ]
        ]
      }
    ]
  },
  {
    "cle": "reglement-votes",
    "titre": "Règlement des Votes",
    "blocs": [
      {
        "type": "date",
        "texte": [
          [
            "Dernière mise à jour : 14 décembre 2026",
            false
          ]
        ]
      },
      {
        "type": "h1",
        "texte": [
          [
            "Règlement des Votes (IMPORTANT)",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "1. Fonctionnement",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Les votes sont ouverts au public durant les périodes définies par le comité. Les résultats sont comptabilisés en temps réel par notre système sécurisé.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "2. Tarifs",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Les votes sont proposés selon les formules suivantes :",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "1 vote",
            true
          ],
          [
            " : 500 F CFA",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "5 votes",
            true
          ],
          [
            " : 2 000 F CFA",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "10 votes",
            true
          ],
          [
            " : 4 500 F CFA",
            false
          ]
        ]
      },
      {
        "type": "li",
        "texte": [
          [
            "30 votes",
            true
          ],
          [
            " : 13 000 F CFA",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le nombre de votes attribué à chaque paiement est déterminé par le système, selon la formule payée.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "3. Validité",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Seuls les votes ayant fait l’objet d’un paiement confirmé via les canaux officiels du site sont pris en compte dans le classement final.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "4. Transparence",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le comité ",
            false
          ],
          [
            "MISS WÊ",
            true
          ],
          [
            " se réserve le droit de procéder à des audits techniques pour vérifier l’intégrité des votes. En cas d’anomalie détectée, les votes suspects pourront être annulés après enquête.",
            false
          ]
        ]
      },
      {
        "type": "h2",
        "texte": [
          [
            "5. Contestation",
            false
          ]
        ]
      },
      {
        "type": "p",
        "texte": [
          [
            "Le décompte du système fait foi. Aucune contestation abusive ou non étayée par des preuves techniques ne sera acceptée. Le comité est souverain dans la validation finale des résultats de vote.",
            false
          ]
        ]
      }
    ]
  }
];

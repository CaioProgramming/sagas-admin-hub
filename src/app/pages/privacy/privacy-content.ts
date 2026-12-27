export type PrivacyLang = 'en' | 'pt-BR';

export interface PrivacySection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  links?: { label: string; url: string }[];
}

export interface PrivacyDocument {
  title: string;
  updated: string;
  intro: string[];
  sections: PrivacySection[];
}

const CONTACT = 'incilustris@gmail.com';
const GEMINI_TERMS = 'https://ai.google.dev/gemini-api/terms';
const GOOGLE_PRIVACY = 'https://policies.google.com/privacy';
const FIREBASE_PRIVACY = 'https://firebase.google.com/support/privacy';
const ADS_PARTNERS = 'https://policies.google.com/technologies/partner-sites';

export const PRIVACY_CONTENT: Record<PrivacyLang, PrivacyDocument> = {
  en: {
    title: 'Sagas Privacy Policy',
    updated: 'Effective December 27, 2026',
    intro: [
      'Sagas is an interactive storytelling app for Android and iOS made by Ilustris, in which the person using it (the "User") plays a story co-written by an AI. This policy describes what stays on the User\'s device, what leaves it, and who receives it.',
    ],
    sections: [
      {
        heading: 'In short',
        items: [
          'Sagas has no accounts, and the User\'s stories are not stored on Ilustris servers.',
          'AI features send story content from the User\'s device to Google, using the User\'s own Gemini API key.',
          'Ilustris uses Google services for crash reports, usage statistics, app configuration and ads.',
          'Ilustris does not sell personal information.',
        ],
      },
      {
        heading: 'What stays on the User\'s device',
        paragraphs: [
          'Sagas, messages, characters, world entries, images, audio and settings are saved on the User\'s device. The User\'s Gemini API key is kept in the device\'s secure storage (Android Keystore or iOS Keychain) and is sent only to Google, to authenticate the User\'s requests.',
          'If the device backs up apps to the User\'s Google or Apple account, app data may be included in that backup under the terms of those services. Backup files exported by the User go wherever the User chooses to save or share them.',
        ],
      },
      {
        heading: 'AI features and Google Gemini',
        paragraphs: [
          'Story generation runs on Google\'s Gemini API. It works only with a Gemini API key created by the User and added to the app. When an AI feature is used, the device sends Google what that feature needs:',
        ],
        items: [
          'The messages written by the User and the recent conversation.',
          'The saga\'s content: title, description, genre, characters, events, world entries and the name the User asked to be called.',
          'Voice recordings, when voice input is used, so they can be transcribed.',
          'Images, when a feature uses them.',
          'The User\'s age range, when the device provides one.',
        ],
      },
      {
        heading: 'How Google handles that content',
        paragraphs: [
          'The content goes directly from the User\'s device to Google. It does not pass through Ilustris servers, and Ilustris cannot read it. Versions of Sagas that show an AI consent notice send nothing until the User accepts it.',
          'What Google may do with it depends on the User\'s key. On the free tier, Google may use the content sent and received to improve its products, and human reviewers may read it. On a paid tier, Google does not use it to improve its products. Google states that users in the European Economic Area, Switzerland and the United Kingdom get the paid-tier data handling. The User must not include sensitive or confidential personal information in stories.',
          'Some Android devices can run part of the AI on the device itself; that processing does not send content to Google\'s servers.',
        ],
        links: [
          { label: 'Gemini API Additional Terms of Service', url: GEMINI_TERMS },
          { label: 'Google Privacy Policy', url: GOOGLE_PRIVACY },
        ],
      },
      {
        heading: 'Diagnostics, statistics and configuration',
        paragraphs: ['Ilustris uses Firebase, a Google service:'],
        items: [
          'Crashlytics receives crash and error reports: device model, system version, app state and technical details. An error report can occasionally include a fragment of the content involved in the error.',
          'Analytics receives usage events, such as creating a saga (with its genre) or viewing an ad, along with device and app identifiers.',
          'Remote Config and Installations deliver app settings and use an installation identifier.',
        ],
        links: [{ label: 'Privacy and Security in Firebase', url: FIREBASE_PRIVACY }],
      },
      {
        heading: 'Ads and purchases',
        paragraphs: [
          'Sagas may show ads through Google AdMob. AdMob may process the User\'s IP address, device information and, where allowed, advertising identifier. Where the law requires it, the app first asks for the User\'s consent to ads. The User may also reset or limit the advertising identifier in the device settings.',
          'Purchases are processed by Google Play or the App Store. Ilustris does not receive card or payment details.',
        ],
        links: [{ label: 'How Google uses data from partner apps', url: ADS_PARTNERS }],
      },
      {
        heading: 'Device permissions',
        items: [
          'Microphone: only for voice input, when started by the User.',
          'Notifications: to inform the User about their sagas.',
          'Internet: for AI features, configuration, ads and loading some images hosted by third parties.',
        ],
      },
      {
        heading: 'Keeping and deleting your data',
        paragraphs: [
          'Data on the device remains until the User deletes it in the app or uninstalls the app. The User may remove the API key in Settings and revoke it in Google AI Studio. Content already sent to Google is kept according to Google\'s terms. Diagnostics and statistics are kept for the periods set by Firebase.',
          `To ask about, access or delete information connected to the use of Sagas, including to exercise rights under laws such as the LGPD and GDPR, the User may write to ${CONTACT}.`,
        ],
      },
      {
        heading: 'Age',
        paragraphs: [
          'Sagas is for adults aged 18 and over. It is not directed at children or teenagers, and persons under 18 may not use it. Where the device or app store provides an age range, Sagas may use it to block AI features for minors. Anyone who believes a person under 18 has provided personal information to Ilustris may contact Ilustris, which will delete what it holds.',
        ],
      },
      {
        heading: 'Changes and contact',
        paragraphs: [
          'Ilustris may update this policy. The current version is always on this page, with its effective date.',
          `Questions: ${CONTACT}`,
        ],
      },
    ],
  },
  'pt-BR': {
    title: 'Política de Privacidade do Sagas',
    updated: 'Em vigor a partir de 27 de dezembro de 2026',
    intro: [
      'O Sagas é um app de histórias interativas para Android e iOS feito pela Ilustris, no qual quem o utiliza (o "Usuário") joga uma história escrita em conjunto com uma IA. Esta política descreve o que fica no aparelho do Usuário, o que sai dele e quem recebe.',
    ],
    sections: [
      {
        heading: 'Resumo',
        items: [
          'O Sagas não tem contas, e as histórias do Usuário não ficam guardadas em servidores da Ilustris.',
          'Os recursos de IA enviam conteúdo da história do aparelho do Usuário para o Google, usando a chave da API do Gemini do próprio Usuário.',
          'A Ilustris usa serviços do Google para relatórios de falha, estatísticas de uso, configuração do app e anúncios.',
          'A Ilustris não vende informações pessoais.',
        ],
      },
      {
        heading: 'O que fica no aparelho do Usuário',
        paragraphs: [
          'Sagas, mensagens, personagens, registros do mundo, imagens, áudios e ajustes são salvos no aparelho do Usuário. A chave do Gemini do Usuário fica no armazenamento seguro do sistema (Android Keystore ou Keychain do iOS) e só é enviada ao Google, para autenticar os pedidos do Usuário.',
          'Se o aparelho faz backup dos apps na conta Google ou Apple do Usuário, os dados do app podem entrar nesse backup, sob os termos desses serviços. Arquivos de backup exportados pelo Usuário vão para onde o Usuário decidir salvá-los ou compartilhá-los.',
        ],
      },
      {
        heading: 'Recursos de IA e Google Gemini',
        paragraphs: [
          'A geração da história usa a API do Gemini, do Google. Ela só funciona com uma chave criada pelo Usuário e adicionada ao app. Quando um recurso de IA é usado, o aparelho envia ao Google o que aquele recurso precisa:',
        ],
        items: [
          'As mensagens escritas pelo Usuário e a conversa recente.',
          'O conteúdo da saga: título, descrição, gênero, personagens, eventos, registros do mundo e o nome pelo qual o Usuário pediu para ser chamado.',
          'Gravações de voz, quando a entrada por voz é usada, para serem transcritas.',
          'Imagens, quando um recurso as utiliza.',
          'A faixa etária do Usuário, quando o aparelho a informa.',
        ],
      },
      {
        heading: 'Como o Google trata esse conteúdo',
        paragraphs: [
          'O conteúdo vai direto do aparelho do Usuário para o Google. Ele não passa por servidores da Ilustris, que não tem como lê-lo. As versões do Sagas que mostram o aviso de consentimento de IA não enviam nada antes do aceite do Usuário.',
          'O que o Google pode fazer com o conteúdo depende da chave do Usuário. No nível gratuito, o Google pode usar o conteúdo enviado e recebido para melhorar os produtos dele, e revisores humanos podem ler. No nível pago, o Google não usa esse conteúdo para melhorar os produtos. O Google informa que usuários do Espaço Econômico Europeu, da Suíça e do Reino Unido recebem o tratamento de dados do nível pago. O Usuário não deve incluir informações pessoais sensíveis ou confidenciais nas histórias.',
          'Alguns aparelhos Android conseguem rodar parte da IA no próprio aparelho; esse processamento não envia conteúdo para os servidores do Google.',
        ],
        links: [
          { label: 'Termos adicionais da API do Gemini', url: GEMINI_TERMS },
          { label: 'Política de Privacidade do Google', url: GOOGLE_PRIVACY },
        ],
      },
      {
        heading: 'Diagnóstico, estatísticas e configuração',
        paragraphs: ['A Ilustris usa o Firebase, um serviço do Google:'],
        items: [
          'O Crashlytics recebe relatórios de falhas e erros: modelo do aparelho, versão do sistema, estado do app e detalhes técnicos. Um relatório de erro pode, às vezes, incluir um trecho do conteúdo envolvido no erro.',
          'O Analytics recebe eventos de uso, como criar uma saga (com o gênero) ou ver um anúncio, junto com identificadores do aparelho e do app.',
          'O Remote Config e o Installations entregam ajustes do app e usam um identificador de instalação.',
        ],
        links: [{ label: 'Privacidade e segurança no Firebase', url: FIREBASE_PRIVACY }],
      },
      {
        heading: 'Anúncios e compras',
        paragraphs: [
          'O Sagas pode mostrar anúncios pelo Google AdMob. O AdMob pode tratar o endereço IP do Usuário, informações do aparelho e, quando permitido, o identificador de publicidade. Onde a lei exige, o app pede antes o consentimento do Usuário para anúncios. O Usuário também pode redefinir ou limitar o identificador nos ajustes do aparelho.',
          'Compras são processadas pelo Google Play ou pela App Store. A Ilustris não recebe dados de cartão ou de pagamento.',
        ],
        links: [{ label: 'Como o Google usa dados de apps parceiros', url: ADS_PARTNERS }],
      },
      {
        heading: 'Permissões do aparelho',
        items: [
          'Microfone: somente para entrada por voz, quando iniciada pelo Usuário.',
          'Notificações: para avisar o Usuário sobre suas sagas.',
          'Internet: para os recursos de IA, configuração, anúncios e algumas imagens hospedadas por terceiros.',
        ],
      },
      {
        heading: 'Guarda e exclusão dos dados',
        paragraphs: [
          'Os dados no aparelho permanecem até que o Usuário os apague no app ou o desinstale. O Usuário pode remover a chave em Configurações e revogá-la no Google AI Studio. O conteúdo já enviado ao Google segue os prazos dos termos do Google. Diagnósticos e estatísticas seguem os prazos definidos pelo Firebase.',
          `Para perguntar, acessar ou apagar informações ligadas ao uso do Sagas, inclusive para exercer direitos previstos na LGPD e no GDPR, o Usuário pode escrever para ${CONTACT}.`,
        ],
      },
      {
        heading: 'Idade',
        paragraphs: [
          'O Sagas é para maiores de 18 anos. Ele não é direcionado a crianças nem a adolescentes, e não pode ser usado por quem tem menos de 18. Quando o aparelho ou a loja informa a faixa etária, o Sagas pode usá-la para bloquear os recursos de IA para menores. Quem acreditar que um menor de 18 anos forneceu informações pessoais à Ilustris pode entrar em contato, e a Ilustris apagará o que tiver.',
        ],
      },
      {
        heading: 'Alterações e contato',
        paragraphs: [
          'A Ilustris pode atualizar esta política. A versão atual fica sempre nesta página, com a data em que passou a valer.',
          `Dúvidas: ${CONTACT}`,
        ],
      },
    ],
  },
};

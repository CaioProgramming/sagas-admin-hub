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
      'Sagas is an interactive storytelling app for Android and iOS made by Ilustris ("we"). You play a story and an AI writes it with you. This page explains what stays on your device, what leaves it, and who receives it.',
    ],
    sections: [
      {
        heading: 'In short',
        items: [
          'Sagas has no accounts, and your stories are not stored on our servers.',
          'AI features send story content from your device to Google, using your own Gemini API key.',
          'We use Google services for crash reports, usage statistics, app configuration and ads.',
          'We do not sell your personal information.',
        ],
      },
      {
        heading: 'What stays on your device',
        paragraphs: [
          'Your sagas, messages, characters, world entries, images, audio and settings are saved on your device. Your Gemini API key is kept in the device\'s secure storage (Android Keystore or iOS Keychain) and is sent only to Google, to authenticate your requests.',
          'If your device backs up apps to your Google or Apple account, app data may be included in that backup under their terms. Backup files you export yourself go wherever you choose to save or share them.',
        ],
      },
      {
        heading: 'AI features and Google Gemini',
        paragraphs: [
          'Story generation runs on Google\'s Gemini API. It works only with a Gemini API key that you create and add to the app. When you use an AI feature, your device sends Google what that feature needs:',
        ],
        items: [
          'The messages you write and the recent conversation.',
          'Your saga\'s content: title, description, genre, characters, events, world entries and the name you asked to be called.',
          'Voice recordings, when you use voice input, so they can be transcribed.',
          'Images, when a feature uses them.',
          'Your age range, when your device provides one.',
        ],
      },
      {
        heading: 'How Google handles that content',
        paragraphs: [
          'The content goes directly from your device to Google. It does not pass through our servers, and we cannot read it. Versions of Sagas that show an AI consent notice send nothing until you accept it.',
          'What Google may do with it depends on your key. On the free tier, Google may use what you send and receive to improve its products, and human reviewers may read it. On a paid tier, Google does not use it to improve its products. Google states that users in the European Economic Area, Switzerland and the United Kingdom get the paid-tier data handling. Do not write sensitive or confidential personal information in your stories.',
          'Some Android devices can run part of the AI on the device itself; that processing does not send content to Google\'s servers.',
        ],
        links: [
          { label: 'Gemini API Additional Terms of Service', url: GEMINI_TERMS },
          { label: 'Google Privacy Policy', url: GOOGLE_PRIVACY },
        ],
      },
      {
        heading: 'Diagnostics, statistics and configuration',
        paragraphs: ['We use Firebase, a Google service:'],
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
          'Sagas may show ads through Google AdMob. AdMob may process your IP address, device information and, where allowed, your advertising identifier. Where the law requires it, the app asks for your ad consent first. You can also reset or limit your advertising identifier in your device settings.',
          'Purchases are processed by Google Play or the App Store. We do not receive your card or payment details.',
        ],
        links: [{ label: 'How Google uses data from partner apps', url: ADS_PARTNERS }],
      },
      {
        heading: 'Device permissions',
        items: [
          'Microphone: only for voice input, when you start it.',
          'Notifications: to tell you about your sagas.',
          'Internet: for AI features, configuration, ads and loading some images hosted by third parties.',
        ],
      },
      {
        heading: 'Keeping and deleting your data',
        paragraphs: [
          'Data on your device stays until you delete it in the app or uninstall it. You can remove your API key in Settings and revoke it in Google AI Studio. Content already sent to Google is kept according to Google\'s terms. Diagnostics and statistics are kept for the periods set by Firebase.',
          `To ask about, access or delete information connected to your use of Sagas, including your rights under laws such as the LGPD and GDPR, write to ${CONTACT}.`,
        ],
      },
      {
        heading: 'Age',
        paragraphs: [
          'Sagas is for adults aged 18 and over. It is not directed at children or teenagers, and you may not use it if you are under 18. Where your device or app store provides an age range, Sagas may use it to block AI features for minors. If you believe someone under 18 has given us personal information, contact us and we will delete what we hold.',
        ],
      },
      {
        heading: 'Changes and contact',
        paragraphs: [
          'We may update this policy. The current version is always on this page, with its effective date.',
          `Questions: ${CONTACT}`,
        ],
      },
    ],
  },
  'pt-BR': {
    title: 'Política de Privacidade do Sagas',
    updated: 'Em vigor a partir de 27 de dezembro de 2026',
    intro: [
      'O Sagas é um app de histórias interativas para Android e iOS feito pela Ilustris ("nós"). Você joga uma história e uma IA escreve com você. Esta página explica o que fica no seu aparelho, o que sai dele e quem recebe.',
    ],
    sections: [
      {
        heading: 'Resumo',
        items: [
          'O Sagas não tem contas, e suas histórias não ficam guardadas em servidores nossos.',
          'Os recursos de IA enviam conteúdo da história do seu aparelho para o Google, usando a sua própria chave da API do Gemini.',
          'Usamos serviços do Google para relatórios de falha, estatísticas de uso, configuração do app e anúncios.',
          'Não vendemos suas informações pessoais.',
        ],
      },
      {
        heading: 'O que fica no seu aparelho',
        paragraphs: [
          'Suas sagas, mensagens, personagens, registros do mundo, imagens, áudios e ajustes são salvos no aparelho. A sua chave do Gemini fica no armazenamento seguro do sistema (Android Keystore ou Keychain do iOS) e só é enviada ao Google, para autenticar os seus pedidos.',
          'Se o aparelho faz backup dos apps na sua conta Google ou Apple, os dados do app podem entrar nesse backup, sob os termos deles. Arquivos de backup que você exporta vão para onde você decidir salvar ou compartilhar.',
        ],
      },
      {
        heading: 'Recursos de IA e Google Gemini',
        paragraphs: [
          'A geração da história usa a API do Gemini, do Google. Ela só funciona com uma chave que você cria e adiciona ao app. Quando você usa um recurso de IA, o aparelho envia ao Google o que aquele recurso precisa:',
        ],
        items: [
          'As mensagens que você escreve e a conversa recente.',
          'O conteúdo da saga: título, descrição, gênero, personagens, eventos, registros do mundo e o nome pelo qual você pediu para ser chamado.',
          'Gravações de voz, quando você usa a entrada por voz, para serem transcritas.',
          'Imagens, quando um recurso as utiliza.',
          'A sua faixa etária, quando o aparelho a informa.',
        ],
      },
      {
        heading: 'Como o Google trata esse conteúdo',
        paragraphs: [
          'O conteúdo vai direto do seu aparelho para o Google. Ele não passa por servidores nossos, e não temos como lê-lo. As versões do Sagas que mostram o aviso de consentimento de IA não enviam nada antes de você aceitar.',
          'O que o Google pode fazer com o conteúdo depende da sua chave. No nível gratuito, o Google pode usar o que você envia e recebe para melhorar os produtos dele, e revisores humanos podem ler. No nível pago, o Google não usa esse conteúdo para melhorar os produtos. O Google informa que usuários do Espaço Econômico Europeu, da Suíça e do Reino Unido recebem o tratamento de dados do nível pago. Não escreva informações pessoais sensíveis ou confidenciais nas suas histórias.',
          'Alguns aparelhos Android conseguem rodar parte da IA no próprio aparelho; esse processamento não envia conteúdo para os servidores do Google.',
        ],
        links: [
          { label: 'Termos adicionais da API do Gemini', url: GEMINI_TERMS },
          { label: 'Política de Privacidade do Google', url: GOOGLE_PRIVACY },
        ],
      },
      {
        heading: 'Diagnóstico, estatísticas e configuração',
        paragraphs: ['Usamos o Firebase, um serviço do Google:'],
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
          'O Sagas pode mostrar anúncios pelo Google AdMob. O AdMob pode tratar seu endereço IP, informações do aparelho e, quando permitido, o identificador de publicidade. Onde a lei exige, o app pede antes o seu consentimento para anúncios. Você também pode redefinir ou limitar o identificador nos ajustes do aparelho.',
          'Compras são processadas pelo Google Play ou pela App Store. Não recebemos os dados do seu cartão ou pagamento.',
        ],
        links: [{ label: 'Como o Google usa dados de apps parceiros', url: ADS_PARTNERS }],
      },
      {
        heading: 'Permissões do aparelho',
        items: [
          'Microfone: somente para entrada por voz, quando você a inicia.',
          'Notificações: para avisar sobre as suas sagas.',
          'Internet: para os recursos de IA, configuração, anúncios e algumas imagens hospedadas por terceiros.',
        ],
      },
      {
        heading: 'Guarda e exclusão dos dados',
        paragraphs: [
          'Os dados no aparelho ficam até você apagá-los no app ou desinstalá-lo. Você pode remover a chave em Configurações e revogá-la no Google AI Studio. O conteúdo já enviado ao Google segue os prazos dos termos do Google. Diagnósticos e estatísticas seguem os prazos definidos pelo Firebase.',
          `Para perguntar, acessar ou apagar informações ligadas ao seu uso do Sagas, incluindo os direitos previstos na LGPD e no GDPR, escreva para ${CONTACT}.`,
        ],
      },
      {
        heading: 'Idade',
        paragraphs: [
          'O Sagas é para maiores de 18 anos. Ele não é direcionado a crianças nem a adolescentes, e não pode ser usado por quem tem menos de 18. Quando o aparelho ou a loja informa a faixa etária, o Sagas pode usá-la para bloquear os recursos de IA para menores. Se você acredita que um menor de 18 anos nos forneceu informações pessoais, entre em contato e apagaremos o que tivermos.',
        ],
      },
      {
        heading: 'Alterações e contato',
        paragraphs: [
          'Podemos atualizar esta política. A versão atual fica sempre nesta página, com a data em que passou a valer.',
          `Dúvidas: ${CONTACT}`,
        ],
      },
    ],
  },
};

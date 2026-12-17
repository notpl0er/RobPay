import { LangCode, NavSection } from './types';

export interface AppCopy {
  nav: Record<NavSection, string>;
  navGroupLabel: string;
  openMenu: string;
  closeMenu: string;
  sidebarDisclaimer: string;
  home: {
    kicker: string;
    headline: string;
    description: string;
    buyCta: string;
    wheelCta: string;
    supportCta: string;
    stepsTitle: string;
    steps: { title: string; desc: string }[];
    whyBuyTitle: string;
    whyBuySubtitle: string;
    whyBuyCta: string;
    whyBuyReasons: {
      id: string;
      title: string;
      desc: string;
      tag?: string;
    }[];
  };
  purchases: {
    title: string;
    subtitle: string;
    catalogTabs: {
      virts: string;
      starterPacks: string;
    };
    starterPacks: {
      tierTabs: [string, string, string];
      tierTitlePrefix: string;
      soonBadge: string;
      bundleBadge: string;
      includesLabel: string;
      pairOfKeys: string;
      plotDocs: [string, string, string];
      tier1Desc: string;
      tier2Desc: string;
      tier3Desc: string;
      buyBtn: string;
      prices: [string, string, string];
    };
    selectPackage: string;
    customAmount: string;
    serverLabel: string;
    serverPlaceholder: string;
    serverHint: string;
    paymentLabel: string;
    totalLabel: string;
    buyButton: string;
    payOrderBtn: string;
    checkPaymentBtn: string;
    checkPaymentTitle: string;
    leaveReviewBtn: string;
    reviewedTag: string;
    historyTitle: string;
    emptyHistory: string;
    statusCompleted: string;
    statusProcessing: string;
    statusExpired: string;
    expiresInPrefix: string;
    deleteOrderBtn: string;
    copied: string;
    copyId: string;
    askSupport: string;
    virtsUnit: string;
    minAmountHint: string;
    errorMinAmount: string;
    errorServer: string;
    authRequiredTitle: string;
    authRequiredDesc: string;
    authRequiredBtn: string;
    orderChatTitle: string;
    openChatBtn: string;
    chatHistoryBtn: string;
    openInSupportBtn: string;
    closeChatBtn: string;
    chatPlaceholder: string;
    sendChatBtn: string;
    checkoutModal: {
      title: string;
      tabs: {
        cards: string;
        crypto: string;
        skins: string;
      };
      methodsFor: string;
      popularTag: string;
      amountTitle: string;
      minPrefix: string;
      promoTitle: string;
      promoPlaceholder: string;
      promoApply: string;
      promoRemove: string;
      promoApplied: string;
      promoInvalid: string;
      termsLabel: string;
      termsError: string;
      youReceive: string;
      payBtnPrefix: string;
      processingBtn: string;
      footerNote: string;
      gateways: {
        cactuspay: string;
        paypal: string;
      };
      uahPaypalHint: string;
      orderCreatedFallback: string;
      goToHistoryBtn: string;
      invoiceReadyTitle: string;
      invoiceReadyDesc: string;
      openPayPageBtn: string;
      checkPayStatusBtn: string;
      checkingPayBtn: string;
      paymentStillWaiting: string;
      paymentWindowHint: string;
      wheelRewardsTitle: string;
      wheelUseDiscount: string;
      wheelBonusLabel: string;
      wheelBonusApplied: string;
      wheelBonusRemove: string;
      closeModalAria: string;
    };
  };
  wheel: {
    kicker: string;
    title: string;
    subtitle: string;
    spinBtn: string;
    spinningBtn: string;
    cooldownPrefix: string;
    authRequiredBtn: string;
    authHint: string;
    authRequiredDesc: string;
    bonusSpinsLabel: string;
    freeSpinReady: string;
    nextFreeSpinIn: string;
    orderBonusRule: string;
    soundOn: string;
    soundOff: string;
    ownerResetBtn: string;
    spinFailedError: string;
    winHeading: string;
    personalCodeLabel: string;
    copyBtn: string;
    copied: string;
    useInShopBtn: string;
    myRewardsTitle: string;
    activeCountSuffix: string;
    emptyRewards: string;
    autoBonusHint: string;
    applyToOrderBtn: string;
    usedTag: string;
    recentWinnersTitle: string;
    recentEmpty: string;
    sectorTypes: {
      discount: string;
      virts: string;
      spin: string;
    };
    bonusUsedBadge: string;
    bonusUsedBtn: string;
    deleteWinnersBtn: string;
    burnModalTitle: string;
    burnModalDesc: string;
    burnModalCancel: string;
    burnModalConfirm: string;
    prizes: Record<string, { shortLabel: string; title: string; subtitle: string }>;
  };
  support: {
    title: string;
    subtitle: string;
    newTicketBtn: string;
    cancelBtn: string;
    authRequiredTitle: string;
    authRequiredDesc: string;
    authRequiredBtn: string;
    buyerLabel: string;
    filters: {
      all: string;
      open: string;
      in_progress: string;
      closed: string;
    };
    statusLabels: {
      open: string;
      in_progress: string;
      closed: string;
    };
    priorityLabels: {
      normal: string;
      urgent: string;
    };
    form: {
      heading: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      categoryLabel: string;
      categories: string[];
      orderIdLabel: string;
      orderIdPlaceholder: string;
      priorityLabel: string;
      messageLabel: string;
      messagePlaceholder: string;
      submitBtn: string;
      validationError: string;
    };
    emptyTickets: string;
    selectPrompt: string;
    replyPlaceholder: string;
    staffReplyPlaceholder: string;
    sendBtn: string;
    closeTicketBtn: string;
    reopenTicketBtn: string;
    markPaidBtn: string;
    markPaidDone: string;
    soundOn: string;
    soundOff: string;
    deleteTicketBtn: string;
    deleteConfirmLabel: string;
    deleteConfirmYes: string;
    deleteConfirmNo: string;
    youLabel: string;
    supportLabel: string;
    autoReply: string;
    staff: {
      loginBtn: string;
      logoutBtn: string;
      activePrefix: string;
      roles: {
        owner: string;
        admin: string;
        staff: string;
        user: string;
      };
      setupTitle: string;
      setupDesc: string;
      setupBtn: string;
      panelTitle: string;
      nicknameLabel: string;
      loginLabel: string;
      passwordLabel: string;
      submitBtn: string;
      teamTitle: string;
      teamToggleShow: string;
      teamToggleHide: string;
      addMemberTitle: string;
      roleLabel: string;
      createAccountBtn: string;
      deleteBtn: string;
      errorInvalid: string;
      replyHint: string;
      assignTitle: string;
      assignHintOwner: string;
      assignHintAdmin: string;
      assignLoginPlaceholder: string;
      assignBtn: string;
      assignSuccess: string;
      usersListTitle: string;
      usersEmpty: string;
      searchPlaceholder: string;
      protectedOwnerLabel: string;
      selfLabel: string;
      removeRoleBtn: string;
      promos: {
        sectionTitle: string;
        sectionDesc: string;
        createTitle: string;
        codeLabel: string;
        codePlaceholder: string;
        discountLabel: string;
        maxUsesLabel: string;
        maxUsesPlaceholder: string;
        createBtn: string;
        saveBtn: string;
        cancelBtn: string;
        editBtn: string;
        deleteBtn: string;
        activeLabel: string;
        pausedLabel: string;
        unlimitedLabel: string;
        usesLabel: string;
        emptyList: string;
        createdSuccess: string;
        updatedSuccess: string;
      };
    };
  };
  reviews: {
    title: string;
    subtitle: string;
    avgRating: string;
    totalReviews: string;
    emptyList: string;
    lockedTitle: string;
    lockedDesc: string;
    lockedAllReviewed: string;
    goToPurchasesBtn: string;
    formTitle: string;
    selectOrderLabel: string;
    ratingLabel: string;
    textLabel: string;
    textPlaceholder: string;
    submitBtn: string;
    ownerFormTitle: string;
    ownerAuthorLabel: string;
    ownerAuthorPlaceholder: string;
    ownerServerLabel: string;
    ownerServerPlaceholder: string;
    ownerAmountLabel: string;
    ownerAmountPlaceholder: string;
    ownerOrderIdLabel: string;
    ownerOrderIdPlaceholder: string;
    ownerSubmitBtn: string;
    replyBtn: string;
    editReplyBtn: string;
    replyPlaceholder: string;
    replySendBtn: string;
    replyCancelBtn: string;
    replyBadgeOwner: string;
    replyBadgeAdmin: string;
    errorEmptyText: string;
    errorCustomValidation: string;
    errorCustomCreateFailed: string;
    errorReplyEmpty: string;
    errorReplyFailed: string;
    deleteReviewTitle: string;
    defaultCustomAmount: string;
    virtsSuffix: string;
  };
  about: {
    title: string;
    subtitle: string;
    introTitle: string;
    introBody: string;
    pillars: { title: string; desc: string }[];
    faqTitle: string;
    faqs: { q: string; a: string }[];
    ctaBuy: string;
    ctaSupport: string;
    supportContactsLabel: string;
    legalSectionTitle: string;
    legalDocs: {
      openBtn: string;
      termsBtn: string;
      privacyBtn: string;
      cookiesBtn: string;
      legalBtn: string;
      closeBtn: string;
      termsTitle: string;
      termsText: string;
      privacyTitle: string;
      privacyText: string;
      cookiesTitle: string;
      cookiesText: string;
      legalTitle: string;
      legalText: string;
    };
  };
  headerAccountBtn: string;
  account: {
    title: string;
    subtitle: string;
    auth: {
      loginTab: string;
      registerTab: string;
      loginTitle: string;
      registerTitle: string;
      nicknameLabel: string;
      nicknamePlaceholder: string;
      loginLabel: string;
      loginPlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      sendCodeBtn: string;
      resendCodeBtn: string;
      codeSentHint: string;
      spamFolderHint: string;
      verifyCodeLabel: string;
      verifyCodePlaceholder: string;
      serverLabel: string;
      serverHint: string;
      passwordLabel: string;
      forgotLink: string;
      forgotTitle: string;
      forgotIdentifierLabel: string;
      forgotIdentifierPlaceholder: string;
      forgotSendBtn: string;
      forgotAlreadyHaveCode: string;
      forgotNewPasswordLabel: string;
      forgotConfirmPasswordLabel: string;
      forgotPasswordMismatch: string;
      forgotSubmitBtn: string;
      forgotSuccess: string;
      backToLoginBtn: string;
      loginSubmitBtn: string;
      registerSubmitBtn: string;
      errorInvalid: string;
      errorEmailRequired: string;
      errorSendCode: string;
      errorSendCodeNetwork: string;
      errorRegisterFailed: string;
      errorResetPassword: string;
      errorResetPasswordNetwork: string;
      benefitsTitle: string;
      benefits: { title: string; desc: string }[];
    };
    profile: {
      memberSince: string;
      savedServer: string;
      noServer: string;
      logoutBtn: string;
      buyMoreBtn: string;
      openSupportBtn: string;
      stats: {
        orders: string;
        virtsBought: string;
        totalSpent: string;
        activeTickets: string;
      };
      tabs: {
        orders: string;
        tickets: string;
        settings: string;
        roles: string;
      };
      ordersEmpty: string;
      ticketsEmpty: string;
      settingsTitle: string;
      saveProfileBtn: string;
      savedSuccess: string;
      passwordSectionTitle: string;
      currentPasswordLabel: string;
      newPasswordLabel: string;
      changePasswordBtn: string;
      passwordChangedSuccess: string;
    };
  };
  authNotice: {
    signedInPrefix: string;
    signedOutPrefix: string;
  };
  notifications: {
    ticketOpenedPrefix: string;
    ticketOpenedSuffix: string;
    urgentTag: string;
    newOrderPrefix: string;
    newMessagePrefix: string;
  };
  footer: {
    prefix: string;
    middle: string;
    supportLink: string;
    suffix: string;
  };
  wallet: {
    applePayTitle: string;
    googlePayTitle: string;
    backToOrders: string;
    loadingSession: string;
    prepareError: string;
  };
}

export const COPY: Record<LangCode, AppCopy> = {
  RU: {
    nav: {
      home: 'Главная',
      purchases: 'Покупки',
      wheel: 'Колесо Фортуны',
      support: 'Поддержка',
      reviews: 'Отзывы',
      about: 'Немного о нас',
      account: 'Личный кабинет',
    },
    headerAccountBtn: 'Кабинет',
    navGroupLabel: 'НАВИГАЦИЯ',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    sidebarDisclaimer: 'RobPay не связан с компанией Kefir. Все права на игровые материалы принадлежат их правообладателям.',
    home: {
      kicker: 'RobPay - Магазин по продаже виртов в Rob Run',
      headline: 'ЛУЧШИЙ МАГАЗИН ПО ПРОДАЖЕ ВИРТОВ',
      description:
        'Моментальная выдача игровой валюты для Rob Run по выгодному курсу. Безопасные сделки, удобные способы оплаты и быстрая поддержка.',
      buyCta: 'КУПИТЬ',
      wheelCta: 'КОЛЕСО ФОРТУНЫ',
      supportCta: 'ОТКРЫТЬ ТИКЕТ',
      stepsTitle: 'КАК ЭТО РАБОТАЕТ',
      steps: [
        {
          title: '01. Выберите сумму',
          desc: 'Укажите нужный объём виртов и название вашего сервера (#eu - 0....) в Rob Run.',
        },
        {
          title: '02. Оплатите заказ',
          desc: 'Выберите удобный способ оплаты и подтвердите платёж в разделе покупок.',
        },
        {
          title: '03. Получите валюту',
          desc: 'Вирты будут вам переданы как можно быстрее.',
        },
      ],
      whyBuyTitle: 'ЗАЧЕМ ПОКУПАТЬ ВИРТЫ У НАС?',
      whyBuySubtitle:
        'RobPay — специализированный сервис для игроков Rob Run: экономим ваше время, даём лучшие цены и гарантируем 100% безопасность.',
      whyBuyCta: 'ОФОРМИТЬ ЗАКАЗ',
      whyBuyReasons: [
        {
          id: 'safety',
          title: '100% безопасность и защита от бана',
          desc: 'Передаём валюту исключительно легальными внутриигровыми механиками без дюпов, читов и подозрительных транзакций. Ваш аккаунт полностью защищён.',
          tag: 'Безопасность',
        },
        {
          id: 'time',
          title: 'Экономия сотен часов фарма',
          desc: 'Забудьте о рутинном грине и фарме ресурсов. Получите капитал сразу, покупайте топовое снаряжение, машины и недвижимость в удовольствие.',
          tag: 'Экономия времени',
        },
        {
          id: 'rate',
          title: 'Честный курс без скрытых комиссий',
          desc: 'Выгодный курс 0.95 ₽ за 1K виртов (475 ₽ за 500K). Фиксированная прозрачная сумма, скидки по накопительным промокодам и честные условия оплаты.',
          tag: 'Выгода',
        },
        {
          id: 'instant',
          title: 'Моментальная выдача и онлайн-тикет',
          desc: 'Сразу после оплаты открывается персональный чат с оператором выдачи. Никаких томительных ожиданий — вирты доставляются в кратчайшие сроки.',
          tag: 'Скорость',
        },
        {
          id: 'support',
          title: 'Круглосуточная поддержка 24/7',
          desc: 'Живые операторы и администраторы на связи в любое время суток. Поможем с любым вопросом по серверу, заказу или оплате за считанные минуты.',
          tag: 'Поддержка 24/7',
        },
        {
          id: 'profile',
          title: 'Личный кабинет и история заказов',
          desc: 'Все чеки, квитанции, статусы платежей и персональные скидки навсегда сохраняются в вашем профиле с возможностью входа в один клик.',
          tag: 'Удобство',
        },
      ],
    },
    purchases: {
      title: 'ПОКУПКИ И ОФОРМЛЕНИЕ',
      subtitle: 'Выберите пакет или введите точное количество виртов и название сервера Rob Run',
      catalogTabs: {
        virts: 'Вирты',
        starterPacks: 'Стартер паки',
      },
      starterPacks: {
        tierTabs: ['Тир 1', 'Тир 2', 'Тир 3'],
        tierTitlePrefix: 'Стартер пак',
        soonBadge: 'Скоро заполним',
        bundleBadge: 'Полный комплект',
        includesLabel: 'В комплекте набора:',
        pairOfKeys: 'Пара ключей',
        plotDocs: ['Документ на участок 1 Уровня', 'Документ на участок 2 Уровня', 'Документ на участок 3 Уровня'],
        tier1Desc: 'Отличный выбор для уверенного старта в Rob Run: всё необходимое, чтобы сразу выйти на карту, занять участок и начать копить капитал.',
        tier2Desc: 'Оптимальный комплект для быстрого развития: серьёзный запас виртов, быстрый транспорт и расширенные возможности для фарма.',
        tier3Desc: 'Топовый набор для полного доминирования: максимальный бюджет, статусный внедорожник и лучшие условия с первой минуты игры.',
        buyBtn: 'КУПИТЬ',
        prices: ['800 ₽', '2 850 ₽', '11 200 ₽'],
      },
      selectPackage: 'Популярные пакеты',
      customAmount: 'Своё количество (тыс. виртов)',
      serverLabel: 'Название сервера',
      serverPlaceholder: '01234',
      serverHint: '5 цифр, начинается с 0',
      paymentLabel: 'Способ оплаты',
      totalLabel: 'Итого к оплате',
      buyButton: 'ОФОРМИТЬ ЗАКАЗ',
      payOrderBtn: 'ОПЛАТИТЬ ЗАКАЗ',
      checkPaymentBtn: 'Проверить',
      checkPaymentTitle: 'Проверить статус оплаты',
      leaveReviewBtn: 'Оставить отзыв',
      reviewedTag: 'Отзыв оставлен',
      historyTitle: 'ИСТОРИЯ ПОКУПОК',
      emptyHistory: 'У вас пока нет оформленных заказов. Выберите пакет выше, чтобы сделать первую покупку.',
      statusCompleted: 'Оплачен и выполнен',
      statusProcessing: 'Ожидает оплаты',
      statusExpired: 'Неактуальный',
      expiresInPrefix: 'Осталось',
      deleteOrderBtn: 'Удалить',
      copied: 'Скопировано',
      copyId: 'Копировать номер',
      askSupport: 'Вопрос по заказу',
      virtsUnit: 'виртов',
      minAmountHint: 'от 500K',
      errorMinAmount: 'Минимальная покупка — от 500K виртов',
      errorServer: 'Введите 5 цифр сервера начиная с 0 (например: #eu - 01234)',
      authRequiredTitle: 'Чтобы купить вирты, войдите в личный кабинет',
      authRequiredDesc:
        'Оформление и оплата заказов доступны только после входа или регистрации в личном кабинете — так ваши покупки и чеки надёжно сохранятся в аккаунте.',
      authRequiredBtn: 'ВОЙТИ В ЛИЧНЫЙ КАБИНЕТ',
      orderChatTitle: 'Чат с поддержкой по заказу',
      openChatBtn: 'Перейти в чат заказа',
      chatHistoryBtn: 'История чата',
      openInSupportBtn: 'Открыть в тикетах',
      closeChatBtn: 'Свернуть',
      chatPlaceholder: 'Напишите уточнение или вопрос сотруднику поддержки...',
      sendChatBtn: 'Отправить',
      checkoutModal: {
        title: 'Оформление и оплата заказа',
        tabs: {
          cards: 'Карты',
          crypto: 'Крипта',
          skins: 'Скины',
        },
        methodsFor: 'Способы оплаты для',
        popularTag: 'Популярный',
        amountTitle: 'Сумма к оплате',
        minPrefix: 'Мин.',
        promoTitle: 'Есть промокод?',
        promoPlaceholder: 'Введите промокод',
        promoApply: 'Применить',
        promoRemove: 'Сбросить',
        promoApplied: 'Промокод применён',
        promoInvalid: 'Промокод не найден (попробуйте ROBPAY10)',
        termsLabel: 'Мне есть 18 лет, я принимаю условия и политику возврата.',
        termsError: 'Подтвердите согласие с условиями перед оплатой.',
        youReceive: 'Вы получите',
        payBtnPrefix: 'Оплатить',
        processingBtn: 'Создание счёта...',
        footerNote: 'Безопасная оплата через {gateway} · Мгновенное создание чата выдачи',
        gateways: {
          cactuspay: 'CactusPay',
          paypal: 'PayPal',
        },
        uahPaypalHint: 'Оплата в гривнах через PayPal проходит в USD по курсу вашего банка.',
        orderCreatedFallback: 'Заказ создан и сохранён в истории',
        goToHistoryBtn: 'Перейти к заказам',
        invoiceReadyTitle: 'Счёт {gateway} создан',
        invoiceReadyDesc: 'Откройте страницу оплаты {gateway}, завершите перевод и нажмите «Проверить оплату».',
        openPayPageBtn: 'Перейти к оплате {gateway}',
        checkPayStatusBtn: 'Проверить оплату',
        checkingPayBtn: 'Проверка...',
        paymentStillWaiting: 'Оплата ещё не поступила. Завершите платёж на странице {gateway} и нажмите «Проверить оплату».',
        paymentWindowHint: 'На оплату заказа даётся 10 минут — если оплата не поступит, статус изменится на «Неактуальный».',
        wheelRewardsTitle: 'Ваши призы Колеса Фортуны',
        wheelUseDiscount: 'Применить',
        wheelBonusLabel: 'Бонус виртов',
        wheelBonusApplied: 'Активирован',
        wheelBonusRemove: 'Убрать',
        closeModalAria: 'Закрыть окно оплаты',
      },
    },
    wheel: {
      kicker: 'Новогодний ивент · RobPay Winter',
      title: 'КОЛЕСО ФОРТУНЫ',
      subtitle:
        'Крутите праздничное колесо раз в 24 часа или получайте дополнительный спин за каждый оплаченный заказ. Выигрывайте скидки до 25% и бонусные вирты до +1 000 000.',
      spinBtn: 'КРУТИТЬ КОЛЕСО',
      spinningBtn: 'КРУТИМ...',
      cooldownPrefix: 'ДОСТУПНО ЧЕРЕЗ',
      authRequiredBtn: 'ВОЙТИ И КРУТИТЬ',
      authHint: 'Требуется вход в аккаунт',
      authRequiredDesc: 'Войдите в личный кабинет, чтобы сохранять выигранные промокоды и бонусы виртов.',
      bonusSpinsLabel: 'Бонусные прокруты',
      freeSpinReady: 'Бесплатный ежедневный прокрут доступен',
      nextFreeSpinIn: 'Следующий бесплатный прокрут через',
      orderBonusRule: '+1 спин за каждый оплаченный заказ',
      soundOn: 'Звук вкл',
      soundOff: 'Звук выкл',
      ownerResetBtn: 'Сбросить кулдаун',
      spinFailedError: 'Не удалось запустить колесо. Попробуйте чуть позже.',
      winHeading: 'Поздравляем с выигрышем!',
      personalCodeLabel: 'Персональный промокод',
      copyBtn: 'Скопировать',
      copied: 'Скопировано',
      useInShopBtn: 'ПЕРЕЙТИ К ПОКУПКЕ С ПРИЗОМ',
      myRewardsTitle: 'Мои награды',
      activeCountSuffix: 'активно',
      emptyRewards: 'Пока нет активных наград — сделайте первый прокрут, чтобы получить скидку или бонус виртов!',
      autoBonusHint: 'Прикрепляется к следующему заказу в 1 клик',
      applyToOrderBtn: 'Использовать',
      usedTag: 'Использовано',
      recentWinnersTitle: 'Последние выигрыши',
      recentEmpty: 'Будьте первым, кто крутит новогоднее колесо!',
      sectorTypes: {
        discount: 'СКИДКА',
        virts: 'ВИРТЫ',
        spin: 'БОНУС',
      },
      bonusUsedBadge: 'БОНУС ИСПОЛЬЗОВАН',
      bonusUsedBtn: 'Бонус уже использован',
      deleteWinnersBtn: 'Удалить',
      burnModalTitle: 'Неиспользованный бонус сгорит!',
      burnModalDesc: 'У вас есть неиспользованный бонус от прошлого прокрута. При новом вращении колеса он сгорит и пропадёт. Вы уверены, что хотите крутить?',
      burnModalCancel: 'Отмена (сохранить)',
      burnModalConfirm: 'Крутить (бонус сгорит)',
      prizes: {
        'disc-5': { shortLabel: '-5%', title: 'Скидка 5%', subtitle: 'Персональный купон на заказ' },
        'bonus-100k': { shortLabel: '+100K', title: '+100 000 виртов', subtitle: '+100к виртов к заказу от 500к' },
        'disc-10': { shortLabel: '-10%', title: 'Скидка 10%', subtitle: 'Персональный купон на заказ' },
        'extra-spin': { shortLabel: '+1 СПИН', title: 'Бонусный прокрут', subtitle: 'Моментальный дополнительный спин' },
        'bonus-250k': { shortLabel: '+250K', title: '+250 000 виртов', subtitle: '+250к виртов к заказу от 1кк' },
        'disc-15': { shortLabel: '-15%', title: 'Скидка 15%', subtitle: 'Выгодный новогодний купон' },
        'bonus-500k': { shortLabel: '+500K', title: '+500 000 виртов', subtitle: '+500к виртов к заказу от 1.5кк' },
        'disc-20': { shortLabel: '-20%', title: 'Скидка 20%', subtitle: 'Праздничная скидка на заказ' },
        'bonus-1m': { shortLabel: '+1M', title: 'Джекпот +1 000 000', subtitle: '+1млн виртов к заказу от 2кк' },
        'disc-25': { shortLabel: '-25%', title: 'VIP Скидка 25%', subtitle: 'Максимальный новогодний купон' },
      },
    },
    support: {
      title: 'ПОДДЕРЖКА · СИСТЕМА ТИКЕТОВ',
      subtitle: 'Создайте обращение, привяжите номер заказа и общайтесь с поддержкой напрямую',
      newTicketBtn: 'СОЗДАТЬ ТИКЕТ',
      cancelBtn: 'Отмена',
      authRequiredTitle: 'Чтобы создать обращение, войдите в личный кабинет',
      authRequiredDesc: 'Обращения в поддержку доступны только после входа или регистрации в личном кабинете — так все ответы и история заказов будут привязаны к вашему аккаунту.',
      authRequiredBtn: 'ВОЙТИ В ЛИЧНЫЙ КАБИНЕТ',
      buyerLabel: 'Покупатель',
      filters: {
        all: 'Все',
        open: 'Открытые',
        in_progress: 'В работе',
        closed: 'Закрытые',
      },
      statusLabels: {
        open: 'Открыт',
        in_progress: 'В работе',
        closed: 'Закрыт',
      },
      priorityLabels: {
        normal: 'Обычный',
        urgent: 'Срочный',
      },
      form: {
        heading: 'Новое обращение в поддержку',
        subjectLabel: 'Тема обращения',
        subjectPlaceholder: 'Кратко опишите вопрос',
        categoryLabel: 'Категория',
        categories: ['Не пришли вирты', 'Ошибка в сервере', 'Проблема с оплатой', 'Другое'],
        orderIdLabel: 'Номер заказа (если есть)',
        orderIdPlaceholder: 'Например: #RP-1042',
        priorityLabel: 'Приоритет',
        messageLabel: 'Подробное описание',
        messagePlaceholder: 'Опишите ситуацию: сервер, время оплаты, способ и детали...',
        submitBtn: 'ОТПРАВИТЬ ТИКЕТ',
        validationError: 'Заполните тему и описание обращения.',
      },
      emptyTickets: 'Тикетов в этой категории пока нет.',
      selectPrompt: 'Выберите тикет слева или создайте новое обращение.',
      replyPlaceholder: 'Напишите ответ в тикет...',
      staffReplyPlaceholder: 'Ответить пользователю от лица поддержки...',
      sendBtn: 'Отправить',
      closeTicketBtn: 'Закрыть тикет',
      reopenTicketBtn: 'Открыть снова',
      markPaidBtn: 'Заказ оплачен',
      markPaidDone: 'Оплата подтверждена',
      soundOn: 'Звук тикетов: вкл',
      soundOff: 'Звук тикетов: выкл',
      deleteTicketBtn: 'Удалить тикет',
      deleteConfirmLabel: 'Удалить?',
      deleteConfirmYes: 'Да',
      deleteConfirmNo: 'Нет',
      youLabel: 'Вы',
      supportLabel: 'Поддержка RobPay',
      autoReply: 'Тикет зарегистрирован в системе RobPay. Оператор уже получил уведомление и ответит вам в этом чате.',
      staff: {
        loginBtn: 'Вход для персонала',
        logoutBtn: 'Выйти',
        activePrefix: 'Вы вошли как',
        roles: {
          owner: 'Владелец',
          admin: 'Администратор',
          staff: 'Персонал',
          user: 'Пользователь (без роли)',
        },
        setupTitle: 'Создание вашего главного аккаунта поддержки',
        setupDesc: 'Настройте свой аккаунт владельца один раз. Через него вы сможете создавать аккаунты для персонала и админов.',
        setupBtn: 'СОЗДАТЬ АККАУНТ ВЛАДЕЛЬЦА',
        panelTitle: 'Авторизация персонала RobPay',
        nicknameLabel: 'Никнейм (отображается в тикетах)',
        loginLabel: 'Логин',
        passwordLabel: 'Пароль',
        submitBtn: 'ВОЙТИ',
        teamTitle: 'Управление ролями',
        teamToggleShow: 'Управление ролями',
        teamToggleHide: 'Скрыть панель',
        addMemberTitle: 'Создать аккаунт сотрудника',
        roleLabel: 'Роль',
        createAccountBtn: 'СОЗДАТЬ АККАУНТ',
        deleteBtn: 'Удалить',
        errorInvalid: 'Неверный логин или пароль.',
        replyHint: 'Статус:',
        assignTitle: 'Выдать или изменить роль по логину',
        assignHintOwner: 'Как владелец, вы можете выдавать роли владельца, администратора и персонала или снимать их.',
        assignHintAdmin: 'Как администратор, вы можете выдавать и снимать роль персонала для обычных пользователей.',
        assignLoginPlaceholder: 'Введите логин пользователя',
        assignBtn: 'ПРИМЕНИТЬ РОЛЬ',
        assignSuccess: 'Роль пользователя обновлена.',
        usersListTitle: 'Зарегистрированные пользователи',
        usersEmpty: 'Пользователей пока нет.',
        searchPlaceholder: 'Поиск по логину или нику...',
        protectedOwnerLabel: 'Главный владелец',
        selfLabel: 'Вы',
        removeRoleBtn: 'Снять роль',
        promos: {
          sectionTitle: 'Управление промокодами',
          sectionDesc: 'Создавайте, редактируйте, ограничивайте по числу активаций или отключайте промокоды для оформления заказов.',
          createTitle: 'Новый промокод',
          codeLabel: 'Код промокода',
          codePlaceholder: 'Например: VIP20',
          discountLabel: 'Скидка (%)',
          maxUsesLabel: 'Лимит активаций',
          maxUsesPlaceholder: 'Без лимита',
          createBtn: 'СОЗДАТЬ ПРОМОКОД',
          saveBtn: 'Сохранить',
          cancelBtn: 'Отмена',
          editBtn: 'Редактировать',
          deleteBtn: 'Удалить',
          activeLabel: 'Активен',
          pausedLabel: 'Отключён',
          unlimitedLabel: '∞',
          usesLabel: 'Использовано',
          emptyList: 'Промокодов пока нет.',
          createdSuccess: 'Промокод создан.',
          updatedSuccess: 'Промокод обновлён.',
        },
      },
    },
    reviews: {
      title: 'ОТЗЫВЫ ПОКУПАТЕЛЕЙ',
      subtitle: 'Реальные отзывы игроков Rob Run — оставить отзыв можно только после оплаты заказа',
      avgRating: 'Средняя оценка',
      totalReviews: 'Всего отзывов',
      emptyList: 'Отзывов пока нет. После оплаты первого заказа вы сможете оставить свой отзыв здесь.',
      lockedTitle: 'Оставить отзыв можно только после оплаты заказа',
      lockedDesc: 'Оформите и оплатите заказ в разделе «Покупки», после чего здесь откроется форма отзыва.',
      lockedAllReviewed: 'Вы уже оставили отзывы по всем вашим оплаченным заказам.',
      goToPurchasesBtn: 'ПЕРЕЙТИ К ПОКУПКАМ',
      formTitle: 'Оставить отзыв по оплаченному заказу',
      selectOrderLabel: 'Оплаченный заказ',
      ratingLabel: 'Оценка',
      textLabel: 'Ваш отзыв',
      textPlaceholder: 'Расскажите, как прошла покупка и выдача виртов...',
      submitBtn: 'ОПУБЛИКОВАТЬ ОТЗЫВ',
      ownerFormTitle: 'Добавить отзыв (Владелец)',
      ownerAuthorLabel: 'Никнейм покупателя',
      ownerAuthorPlaceholder: 'Например: Korsar_RR',
      ownerServerLabel: 'Сервер (необязательно)',
      ownerServerPlaceholder: '#eu - 01234',
      ownerAmountLabel: 'Сумма виртов',
      ownerAmountPlaceholder: 'Например: 2M виртов',
      ownerOrderIdLabel: 'Номер заказа (необязательно)',
      ownerOrderIdPlaceholder: 'Авто (#RP-...)',
      ownerSubmitBtn: 'СОЗДАТЬ ОТЗЫВ',
      replyBtn: 'Ответить на отзыв',
      editReplyBtn: 'Изменить ответ',
      replyPlaceholder: 'Напишите официальный ответ покупателю...',
      replySendBtn: 'Отправить',
      replyCancelBtn: 'Отмена',
      replyBadgeOwner: 'Ответ владельца',
      replyBadgeAdmin: 'Ответ администратора',
      errorEmptyText: 'Напишите текст отзыва.',
      errorCustomValidation: 'Укажите никнейм (от 2 символов) и текст отзыва.',
      errorCustomCreateFailed: 'Не удалось создать отзыв',
      errorReplyEmpty: 'Введите текст ответа.',
      errorReplyFailed: 'Не удалось отправить ответ',
      deleteReviewTitle: 'Удалить отзыв',
      defaultCustomAmount: '2M виртов',
      virtsSuffix: 'виртов',
    },
    about: {
      title: 'НЕМНОГО О НАС',
      subtitle: 'Почему игроки Rob Run выбирают RobPay (rob-pay.store)',
      introTitle: 'Сервис, созданный игроками для игроков',
      introBody:
        'RobPay — специализированная площадка по продаже игровой валюты для Rob Run. Мы делаем упор на прозрачный курс, понятное оформление заказа за пару кликов и собственную систему тикетов, где ни один вопрос не остаётся без ответа.',
      pillars: [
        {
          title: 'Быстрая выдача',
          desc: 'Заявки обрабатываются в приоритетном порядке сразу после подтверждения оплаты.',
        },
        {
          title: 'Честный курс',
          desc: 'Итоговая стоимость видна сразу до оформления — без скрытых комиссий.',
        },
        {
          title: 'Своя тикет-поддержка',
          desc: 'Вся переписка по заказу хранится в личном тикете с историей статусов.',
        },
      ],
      faqTitle: 'ЧАСТЫЕ ВОПРОСЫ',
      faqs: [
        {
          q: 'Как быстро зачисляются вирты после заказа?',
          a: 'Обычно выдача занимает от 2 до 10 минут после подтверждения оплаты. Статус заказа сразу обновляется во вкладке «Покупки».',
        },
        {
          q: 'Что делать, если я ошибся с сервером?',
          a: 'Сразу откройте тикет в разделе «Поддержка», выберите категорию «Ошибка в сервере», укажите номер заказа (#RP-...) и нужный сервер — оператор перенаправит выдачу.',
        },
        {
          q: 'Где посмотреть статус моего обращения?',
          a: 'Все ваши тикеты, ответы поддержки и статусы (Открыт, В работе, Закрыт) находятся на странице «Поддержка».',
        },
      ],
      ctaBuy: 'ПЕРЕЙТИ К ПОКУПКАМ',
      ctaSupport: 'НАПИСАТЬ В ПОДДЕРЖКУ',
      supportContactsLabel: 'Служба поддержки и контакты:',
      legalSectionTitle: 'Правовая документация',
      legalDocs: {
        openBtn: 'Открыть →',
        termsBtn: 'Правила пользования',
        privacyBtn: 'Политика конфиденциальности',
        cookiesBtn: 'Политика cookie',
        legalBtn: 'Юридическая информация',
        closeBtn: 'Закрыть',
        termsTitle: 'Правила пользования сервисом',
        termsText: '1. Общие положения\nНастоящие Правила регулируют порядок предоставления услуг интернет-магазина RobPay (rob-pay.store) по продаже игровой валюты (виртов) для игры Rob Run.\n\n2. Оформление и оплата заказов\nПользователь самостоятельно выбирает сервер, сумму заказа и способ оплаты. Все расчеты производятся в рублях через защищенные платежные шлюзы. После подтверждения оплаты заказ передается в обработку для выдачи виртов.\n\n3. Безопасность и ответственность\nСервис гарантирует конфиденциальность персональных данных и защиту всех транзакций. Администрация не несет ответственности за сбои на игровых серверах Rob Run, находящиеся вне зоны нашего контроля.',
        privacyTitle: 'Политика конфиденциальности',
        privacyText: 'Настоящая Политика описывает, какие данные собираются при использовании сайта и сервисов RobPay, а также как эти данные обрабатываются и защищаются.\n\nКакие данные могут собираться:\nДанные учетной записи (логин, никнейм, привязанный email), технические идентификаторы и сведения о транзакциях — в объеме, необходимом для предоставления функционала и обеспечения безопасности.\n\nКак используются данные:\nМы используем данные для аутентификации, поддержки работы сервиса, предотвращения злоупотреблений, улучшения пользовательского опыта и обработки обращений в службу поддержки araeze67@gmail.com.\n\nЗащита данных:\nВсе персональные данные и пароли хранятся на защищенных серверах с применением надежного шифрования. Передача данных сторонним лицам исключена.',
        cookiesTitle: 'Политика cookie',
        cookiesText: 'Сайт RobPay использует файлы cookie и аналогичные технологии для обеспечения корректной работы авторизации, сессий пользователей и сохранения языковых предпочтений.\n\nПродолжая использовать наш сайт, вы соглашаетесь с использованием файлов cookie в соответствии с настоящей политикой. Вы можете в любой момент отключить сохранение cookie в настройках своего браузера.',
        legalTitle: 'Юридическая информация',
        legalText: 'Информация на этой странице предназначена для ознакомления и может обновляться без предварительного уведомления.\n\nОтветственность:\nАдминистрация сервиса RobPay не несет ответственности за любые прямые или косвенные убытки, возникшие в результате использования материалов, программного обеспечения или рекомендаций, размещенных на сайте.\n\nПо всем вопросам вы можете обращаться на нашу официальную почту поддержки: araeze67@gmail.com.',
      },
    },
    account: {
      title: 'ЛИЧНЫЙ КАБИНЕТ ПОКУПАТЕЛЯ',
      subtitle: 'История ваших покупок, сохранённый сервер Rob Run, тикеты и настройки профиля',
      auth: {
        loginTab: 'Вход',
        registerTab: 'Регистрация',
        loginTitle: 'Вход в аккаунт покупателя',
        registerTitle: 'Создать аккаунт покупателя',
        nicknameLabel: 'Ваш никнейм',
        nicknamePlaceholder: 'Например: Korsar_RR',
        loginLabel: 'Логин',
        loginPlaceholder: 'Латиница и цифры, от 3 символов',
        emailLabel: 'Электронная почта',
        emailPlaceholder: 'you@example.com',
        sendCodeBtn: 'Отправить код',
        resendCodeBtn: 'Отправить снова',
        codeSentHint: '6-значный код отправлен на почту (действует 10 минут)',
        spamFolderHint: 'Если не приходит код, проверьте папку «Спам»',
        verifyCodeLabel: 'Код подтверждения (6 цифр)',
        verifyCodePlaceholder: '000000',
        serverLabel: 'Сервер Rob Run по умолчанию (необязательно)',
        serverHint: '5 цифр, с 0',
        passwordLabel: 'Пароль',
        forgotLink: 'Забыли пароль?',
        forgotTitle: 'Восстановление пароля',
        forgotIdentifierLabel: 'Email или логин',
        forgotIdentifierPlaceholder: 'Введите привязанный email или логин',
        forgotSendBtn: 'ОТПРАВИТЬ 6-ЗНАЧНЫЙ КОД',
        forgotAlreadyHaveCode: 'У меня уже есть код',
        forgotNewPasswordLabel: 'Новый пароль',
        forgotConfirmPasswordLabel: 'Повторите новый пароль',
        forgotPasswordMismatch: 'Пароли не совпадают.',
        forgotSubmitBtn: 'СОХРАНИТЬ НОВЫЙ ПАРОЛЬ',
        forgotSuccess: 'Пароль обновлён. Теперь вы можете войти с новым паролем.',
        backToLoginBtn: 'Вернуться ко входу',
        loginSubmitBtn: 'ВОЙТИ В КАБИНЕТ',
        registerSubmitBtn: 'ЗАРЕГИСТРИРОВАТЬСЯ',
        errorInvalid: 'Неверный логин или пароль.',
        errorEmailRequired: 'Укажите корректный email и подтвердите его 6-значным кодом.',
        errorSendCode: 'Не удалось отправить код',
        errorSendCodeNetwork: 'Ошибка сети при отправке кода',
        errorRegisterFailed: 'Ошибка регистрации',
        errorResetPassword: 'Не удалось обновить пароль',
        errorResetPasswordNetwork: 'Ошибка сети при сбросе пароля',
        benefitsTitle: 'ЗАЧЕМ НУЖЕН ЛИЧНЫЙ КАБИНЕТ',
        benefits: [
          {
            title: 'Все покупки в одном месте',
            desc: 'Ваши заказы и чеки привязываются к аккаунту и не теряются при смене устройства или браузера.',
          },
          {
            title: 'Автозаполнение сервера',
            desc: 'Сохраните ваш сервер (#eu - 0....) в профиле — он сразу подставится при новом заказе.',
          },
          {
            title: 'Именные тикеты и отзывы',
            desc: 'В поддержке и отзывах отображается ваш никнейм, а все обращения всегда под рукой.',
          },
        ],
      },
      profile: {
        memberSince: 'В RobPay с',
        savedServer: 'Сервер по умолчанию',
        noServer: 'Не указан',
        logoutBtn: 'Выйти',
        buyMoreBtn: 'КУПИТЬ ВИРТЫ',
        openSupportBtn: 'ПОДДЕРЖКА',
        stats: {
          orders: 'Всего заказов',
          virtsBought: 'Куплено виртов',
          totalSpent: 'Сумма оплат',
          activeTickets: 'Активные тикеты',
        },
        tabs: {
          orders: 'Мои заказы',
          tickets: 'Мои тикеты',
          settings: 'Настройки профиля',
          roles: 'Управление ролями',
        },
        ordersEmpty: 'У вас пока нет заказов. Перейдите в раздел «Покупки», чтобы оформить первый.',
        ticketsEmpty: 'У вас пока нет обращений в поддержку.',
        settingsTitle: 'Данные профиля',
        saveProfileBtn: 'СОХРАНИТЬ ИЗМЕНЕНИЯ',
        savedSuccess: 'Профиль обновлён.',
        passwordSectionTitle: 'Смена пароля',
        currentPasswordLabel: 'Текущий пароль',
        newPasswordLabel: 'Новый пароль',
        changePasswordBtn: 'ОБНОВИТЬ ПАРОЛЬ',
        passwordChangedSuccess: 'Пароль успешно изменён.',
      },
    },
    authNotice: {
      signedInPrefix: 'Вы вошли в аккаунт',
      signedOutPrefix: 'Вы вышли из аккаунта',
    },
    notifications: {
      ticketOpenedPrefix: 'Обращение',
      ticketOpenedSuffix: 'было открыто!',
      urgentTag: 'Срочно',
      newOrderPrefix: 'Новый заказ',
      newMessagePrefix: 'Новое сообщение в обращении',
    },
    footer: {
      prefix: 'Остались вопросы? - заходи в наш дискорд сервер ',
      middle: ' или ',
      supportLink: 'создай обращение в поддержку',
      suffix: '!',
    },
    wallet: {
      applePayTitle: 'Оплата Apple Pay',
      googlePayTitle: 'Оплата Google Pay',
      backToOrders: 'К заказам',
      loadingSession: 'Загрузка платёжной сессии...',
      prepareError: 'Не удалось подготовить счёт для Apple Pay / Google Pay.',
    },
  },
  EN: {
    nav: {
      home: 'Home',
      purchases: 'Purchases',
      wheel: 'Fortune Wheel',
      support: 'Support',
      reviews: 'Reviews',
      about: 'About Us',
      account: 'Account',
    },
    headerAccountBtn: 'Account',
    navGroupLabel: 'NAVIGATION',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    sidebarDisclaimer: 'RobPay is not affiliated with Kefir. All game asset rights belong to their respective copyright holders.',
    home: {
      kicker: 'RobPay - Virtual Currency Shop for Rob Run',
      headline: 'THE BEST VIRTUAL CURRENCY SHOP',
      description:
        'Instant delivery of in-game currency for Rob Run at the best rate. Secure deals, convenient payment methods, and fast support.',
      buyCta: 'BUY',
      wheelCta: 'FORTUNE WHEEL',
      supportCta: 'OPEN TICKET',
      stepsTitle: 'HOW IT WORKS',
      steps: [
        {
          title: '01. Choose amount',
          desc: 'Choose your currency package and enter your Rob Run server name (#eu - 0....).',
        },
        {
          title: '02. Pay order',
          desc: 'Select a payment method and confirm payment in Purchases.',
        },
        {
          title: '03. Receive funds',
          desc: 'Virts will be transferred to you as quickly as possible.',
        },
      ],
      whyBuyTitle: 'WHY BUY VIRTS FROM US?',
      whyBuySubtitle:
        'RobPay is a premier service built for Rob Run players: save countless grinding hours, enjoy competitive rates, and play with peace of mind.',
      whyBuyCta: 'BUY VIRTS NOW',
      whyBuyReasons: [
        {
          id: 'safety',
          title: '100% Safe with Zero Ban Risk',
          desc: 'We transfer virtual currency exclusively via verified in-game mechanics with no cheats or dupes. Your game account remains completely protected.',
          tag: 'Security',
        },
        {
          id: 'time',
          title: 'Save Hundreds of Grinding Hours',
          desc: 'Skip tedious resource farming and repetitive grind. Get capital immediately and focus on high-tier gear, vehicles, and real fun.',
          tag: 'Save Time',
        },
        {
          id: 'rate',
          title: 'Fair Pricing & No Hidden Fees',
          desc: 'Enjoy competitive market rates, transparent totals without hidden surcharges, and discounts via promo codes.',
          tag: 'Best Value',
        },
        {
          id: 'instant',
          title: 'Instant Delivery & Private Chat',
          desc: 'A dedicated operator chat opens right after payment confirmation. Quick transfers without waiting in line.',
          tag: 'Fast Delivery',
        },
        {
          id: 'support',
          title: '24/7 Dedicated Support',
          desc: 'Real support agents and administrators are always online to help with server queries, orders, and payment assistance.',
          tag: 'Support 24/7',
        },
        {
          id: 'profile',
          title: 'Customer Dashboard & History',
          desc: 'Track order statuses, receipts, transaction details, and loyalty bonuses all in one place.',
          tag: 'Convenience',
        },
      ],
    },
    purchases: {
      title: 'PURCHASES & CHECKOUT',
      subtitle: 'Pick a bundle or enter a custom amount and your Rob Run server name',
      catalogTabs: {
        virts: 'Virts',
        starterPacks: 'Starter Packs',
      },
      starterPacks: {
        tierTabs: ['Tier 1', 'Tier 2', 'Tier 3'],
        tierTitlePrefix: 'Starter Pack',
        soonBadge: 'Coming soon',
        bundleBadge: 'Full Bundle',
        includesLabel: 'Package includes:',
        pairOfKeys: 'Pair of Keys',
        plotDocs: ['Tier 1 Plot Document', 'Tier 2 Plot Document', 'Tier 3 Plot Document'],
        tier1Desc: 'A solid choice for a confident start in Rob Run: everything you need to hit the map, secure a plot, and build your bankroll right away.',
        tier2Desc: 'Balanced upgrade for rapid progression: a strong cash reserve, fast transport across the map, and upgraded farming potential.',
        tier3Desc: 'Top-tier bundle for full dominance: maximum starting capital, a flagship SUV, and the best setup from minute one.',
        buyBtn: 'BUY',
        prices: ['800 ₽', '2,850 ₽', '11,200 ₽'],
      },
      selectPackage: 'Popular packages',
      customAmount: 'Custom amount (K units)',
      serverLabel: 'Server name',
      serverPlaceholder: '01234',
      serverHint: '5 digits starting with 0',
      paymentLabel: 'Payment method',
      totalLabel: 'Total to pay',
      buyButton: 'PLACE ORDER',
      payOrderBtn: 'PAY ORDER',
      checkPaymentBtn: 'Check',
      checkPaymentTitle: 'Check payment status',
      leaveReviewBtn: 'Leave review',
      reviewedTag: 'Reviewed',
      historyTitle: 'ORDER HISTORY',
      emptyHistory: 'No orders yet. Choose a package above to place your first order.',
      statusCompleted: 'Paid & Completed',
      statusProcessing: 'Awaiting payment',
      statusExpired: 'Inactive',
      expiresInPrefix: 'Time left',
      deleteOrderBtn: 'Delete',
      copied: 'Copied',
      copyId: 'Copy ID',
      askSupport: 'Ask support',
      virtsUnit: 'currency',
      minAmountHint: 'min 500K',
      errorMinAmount: 'Minimum purchase is 500K currency',
      errorServer: 'Enter 5 server digits starting with 0 (e.g. #eu - 01234)',
      authRequiredTitle: 'Sign in to your account to buy currency',
      authRequiredDesc:
        'Placing and paying for orders requires signing in or registering in your Customer Account so all purchases stay saved to your profile.',
      authRequiredBtn: 'SIGN IN TO ACCOUNT',
      orderChatTitle: 'Order support chat',
      openChatBtn: 'Go to order chat',
      chatHistoryBtn: 'Chat history',
      openInSupportBtn: 'Open in Support',
      closeChatBtn: 'Hide',
      chatPlaceholder: 'Enter your in-game nickname or message for support...',
      sendChatBtn: 'Send',
      checkoutModal: {
        title: 'Order Checkout & Payment',
        tabs: {
          cards: 'Cards',
          crypto: 'Crypto',
          skins: 'Skins',
        },
        methodsFor: 'Payment methods for',
        popularTag: 'Popular',
        amountTitle: 'Payment amount',
        minPrefix: 'Min.',
        promoTitle: 'Have a promo code?',
        promoPlaceholder: 'Enter promo code',
        promoApply: 'Apply',
        promoRemove: 'Remove',
        promoApplied: 'Promo code applied',
        promoInvalid: 'Promo code not found (try ROBPAY10)',
        termsLabel: 'I am 18+ and accept the terms of service and refund policy.',
        termsError: 'Please accept the terms before paying.',
        youReceive: 'You will receive',
        payBtnPrefix: 'Pay',
        processingBtn: 'Creating invoice...',
        footerNote: 'Secured via {gateway} · Delivery chat opens automatically after payment',
        gateways: {
          cactuspay: 'CactusPay',
          paypal: 'PayPal',
        },
        uahPaypalHint: 'UAH payments via PayPal are processed in USD at your bank exchange rate.',
        orderCreatedFallback: 'Order created and saved to history',
        goToHistoryBtn: 'View order history',
        invoiceReadyTitle: '{gateway} invoice created',
        invoiceReadyDesc: 'Open the {gateway} payment page, complete the transfer, then click "Check payment".',
        openPayPageBtn: 'Open {gateway} payment',
        checkPayStatusBtn: 'Check payment',
        checkingPayBtn: 'Checking...',
        paymentStillWaiting: 'Payment has not arrived yet. Finish paying on {gateway} and click "Check payment".',
        paymentWindowHint: 'You have 10 minutes to complete payment before the order becomes inactive.',
        wheelRewardsTitle: 'Your Fortune Wheel Prizes',
        wheelUseDiscount: 'Apply',
        wheelBonusLabel: 'Virts Bonus',
        wheelBonusApplied: 'Activated',
        wheelBonusRemove: 'Remove',
        closeModalAria: 'Close checkout modal',
      },
    },
    wheel: {
      kicker: 'Holiday Event · RobPay Winter',
      title: 'WHEEL OF FORTUNE',
      subtitle:
        'Spin the festive wheel once every 24 hours or earn a bonus spin for every completed order. Win discounts up to 25% and bonus virts up to +1,000,000.',
      spinBtn: 'SPIN THE WHEEL',
      spinningBtn: 'SPINNING...',
      cooldownPrefix: 'AVAILABLE IN',
      authRequiredBtn: 'SIGN IN TO SPIN',
      authHint: 'Account sign-in required',
      authRequiredDesc: 'Sign in to your account to keep won promo codes and bonus virts.',
      bonusSpinsLabel: 'Bonus spins',
      freeSpinReady: 'Free daily spin is ready',
      nextFreeSpinIn: 'Next free spin in',
      orderBonusRule: '+1 spin per completed order',
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
      ownerResetBtn: 'Reset cooldown',
      spinFailedError: 'Could not spin the wheel. Please try again.',
      winHeading: 'You Won a Prize!',
      personalCodeLabel: 'Personal promo code',
      copyBtn: 'Copy',
      copied: 'Copied',
      useInShopBtn: 'GO TO SHOP WITH PRIZE',
      myRewardsTitle: 'My Rewards',
      activeCountSuffix: 'active',
      emptyRewards: 'No active rewards yet — spin the wheel to unlock discounts or bonus virts!',
      autoBonusHint: 'Attaches to your next order in 1 click',
      applyToOrderBtn: 'Use',
      usedTag: 'Used',
      recentWinnersTitle: 'Recent Winners',
      recentEmpty: 'Be the first to spin the New Year wheel!',
      sectorTypes: {
        discount: 'DISCOUNT',
        virts: 'VIRTS',
        spin: 'BONUS',
      },
      bonusUsedBadge: 'BONUS USED',
      bonusUsedBtn: 'Bonus already used',
      deleteWinnersBtn: 'Clear',
      burnModalTitle: 'Unused bonus will expire!',
      burnModalDesc: 'You have an unused bonus from your previous spin. Spinning again will overwrite and burn it. Are you sure you want to spin?',
      burnModalCancel: 'Cancel (keep bonus)',
      burnModalConfirm: 'Spin (burn bonus)',
      prizes: {
        'disc-5': { shortLabel: '-5%', title: '5% Discount', subtitle: 'Personal order promo coupon' },
        'bonus-100k': { shortLabel: '+100K', title: '+100,000 Virts', subtitle: '+100K virts on orders from 500K' },
        'disc-10': { shortLabel: '-10%', title: '10% Discount', subtitle: 'Personal order promo coupon' },
        'extra-spin': { shortLabel: '+1 SPIN', title: 'Bonus Spin', subtitle: 'Instant extra wheel spin' },
        'bonus-250k': { shortLabel: '+250K', title: '+250,000 Virts', subtitle: '+250K virts on orders from 1M' },
        'disc-15': { shortLabel: '-15%', title: '15% Discount', subtitle: 'Great holiday discount coupon' },
        'bonus-500k': { shortLabel: '+500K', title: '+500,000 Virts', subtitle: '+500K virts on orders from 1.5M' },
        'disc-20': { shortLabel: '-20%', title: '20% Discount', subtitle: 'Festive order discount' },
        'bonus-1m': { shortLabel: '+1M', title: 'Jackpot +1,000,000', subtitle: '+1M virts on orders from 2M' },
        'disc-25': { shortLabel: '-25%', title: 'VIP 25% Discount', subtitle: 'Maximum holiday discount coupon' },
      },
    },
    support: {
      title: 'SUPPORT · TICKET SYSTEM',
      subtitle: 'Create a ticket, link your order ID, and message support directly',
      newTicketBtn: 'NEW TICKET',
      cancelBtn: 'Cancel',
      authRequiredTitle: 'Sign in to your account to open a support ticket',
      authRequiredDesc: 'Support tickets require signing in or registering in your Customer Account so replies and order references stay linked to your profile.',
      authRequiredBtn: 'SIGN IN TO ACCOUNT',
      buyerLabel: 'Buyer',
      filters: {
        all: 'All',
        open: 'Open',
        in_progress: 'In Progress',
        closed: 'Closed',
      },
      statusLabels: {
        open: 'Open',
        in_progress: 'In Progress',
        closed: 'Closed',
      },
      priorityLabels: {
        normal: 'Normal',
        urgent: 'Urgent',
      },
      form: {
        heading: 'Create a support ticket',
        subjectLabel: 'Subject',
        subjectPlaceholder: 'Briefly describe your issue',
        categoryLabel: 'Category',
        categories: ['Missing currency', 'Wrong server', 'Payment issue', 'Other'],
        orderIdLabel: 'Order ID (optional)',
        orderIdPlaceholder: 'e.g. #RP-1042',
        priorityLabel: 'Priority',
        messageLabel: 'Message',
        messagePlaceholder: 'Describe server, payment time, method, and details...',
        submitBtn: 'SUBMIT TICKET',
        validationError: 'Please fill in both subject and message.',
      },
      emptyTickets: 'No tickets in this filter yet.',
      selectPrompt: 'Select a ticket on the left or create a new one.',
      replyPlaceholder: 'Write a reply...',
      staffReplyPlaceholder: 'Reply to customer as RobPay Support...',
      sendBtn: 'Send',
      closeTicketBtn: 'Close ticket',
      reopenTicketBtn: 'Reopen',
      markPaidBtn: 'Order Paid',
      markPaidDone: 'Payment confirmed',
      soundOn: 'Ticket sound: On',
      soundOff: 'Ticket sound: Off',
      deleteTicketBtn: 'Delete ticket',
      deleteConfirmLabel: 'Delete?',
      deleteConfirmYes: 'Yes',
      deleteConfirmNo: 'No',
      youLabel: 'You',
      supportLabel: 'RobPay Support',
      autoReply: 'Your ticket is registered in RobPay. An agent has been notified and will reply here shortly.',
      staff: {
        loginBtn: 'Staff Login',
        logoutBtn: 'Sign Out',
        activePrefix: 'Signed in as',
        roles: {
          owner: 'Owner',
          admin: 'Admin',
          staff: 'Staff',
          user: 'Regular user (no role)',
        },
        setupTitle: 'Set up your Owner support account',
        setupDesc: 'Create your main owner account once. You can add staff and admin accounts from it.',
        setupBtn: 'CREATE OWNER ACCOUNT',
        panelTitle: 'RobPay Staff Sign In',
        nicknameLabel: 'Nickname (shown in tickets)',
        loginLabel: 'Login',
        passwordLabel: 'Password',
        submitBtn: 'SIGN IN',
        teamTitle: 'Role Management',
        teamToggleShow: 'Manage Roles',
        teamToggleHide: 'Hide Panel',
        addMemberTitle: 'Create staff or admin account',
        roleLabel: 'Role',
        createAccountBtn: 'CREATE ACCOUNT',
        deleteBtn: 'Delete',
        errorInvalid: 'Invalid login or password.',
        replyHint: 'Status:',
        assignTitle: 'Assign or update role by login',
        assignHintOwner: 'As Owner, you can assign Owner, Admin, or Staff roles, or remove roles.',
        assignHintAdmin: 'As Admin, you can assign or remove the Staff role for regular users.',
        assignLoginPlaceholder: 'Enter user login',
        assignBtn: 'APPLY ROLE',
        assignSuccess: 'User role updated.',
        usersListTitle: 'Registered users',
        usersEmpty: 'No registered users yet.',
        searchPlaceholder: 'Search by login or nickname...',
        protectedOwnerLabel: 'Primary owner',
        selfLabel: 'You',
        removeRoleBtn: 'Remove role',
        promos: {
          sectionTitle: 'Promo Code Management',
          sectionDesc: 'Create, edit, cap usage limits, or pause promo codes available at checkout.',
          createTitle: 'New promo code',
          codeLabel: 'Promo code',
          codePlaceholder: 'e.g. VIP20',
          discountLabel: 'Discount (%)',
          maxUsesLabel: 'Usage limit',
          maxUsesPlaceholder: 'Unlimited',
          createBtn: 'CREATE PROMO',
          saveBtn: 'Save',
          cancelBtn: 'Cancel',
          editBtn: 'Edit',
          deleteBtn: 'Delete',
          activeLabel: 'Active',
          pausedLabel: 'Paused',
          unlimitedLabel: '∞',
          usesLabel: 'Used',
          emptyList: 'No promo codes yet.',
          createdSuccess: 'Promo code created.',
          updatedSuccess: 'Promo code updated.',
        },
      },
    },
    reviews: {
      title: 'CUSTOMER REVIEWS',
      subtitle: 'Verified feedback — reviews can only be posted after paying for an order',
      avgRating: 'Average rating',
      totalReviews: 'Total reviews',
      emptyList: 'No reviews yet. Once you pay for an order, you can publish a review here.',
      lockedTitle: 'Reviews are available only after paying for an order',
      lockedDesc: 'Create and pay for an order in Purchases to unlock the review form.',
      lockedAllReviewed: 'You have already reviewed all your paid orders.',
      goToPurchasesBtn: 'GO TO PURCHASES',
      formTitle: 'Leave a review for a paid order',
      selectOrderLabel: 'Paid order',
      ratingLabel: 'Rating',
      textLabel: 'Review text',
      textPlaceholder: 'Share how your purchase and delivery went...',
      submitBtn: 'PUBLISH REVIEW',
      ownerFormTitle: 'Create Review (Owner)',
      ownerAuthorLabel: 'Buyer nickname',
      ownerAuthorPlaceholder: 'e.g. Korsar_RR',
      ownerServerLabel: 'Server (optional)',
      ownerServerPlaceholder: '#eu - 01234',
      ownerAmountLabel: 'Amount',
      ownerAmountPlaceholder: 'e.g. 2M virts',
      ownerOrderIdLabel: 'Order ID (optional)',
      ownerOrderIdPlaceholder: 'Auto (#RP-...)',
      ownerSubmitBtn: 'PUBLISH CUSTOM REVIEW',
      replyBtn: 'Reply to review',
      editReplyBtn: 'Edit reply',
      replyPlaceholder: 'Write an official reply to the buyer...',
      replySendBtn: 'Send',
      replyCancelBtn: 'Cancel',
      replyBadgeOwner: 'Owner reply',
      replyBadgeAdmin: 'Admin reply',
      errorEmptyText: 'Please write your review text.',
      errorCustomValidation: 'Enter a nickname (at least 2 chars) and review text.',
      errorCustomCreateFailed: 'Failed to publish review',
      errorReplyEmpty: 'Please enter a reply message.',
      errorReplyFailed: 'Failed to send reply',
      deleteReviewTitle: 'Delete review',
      defaultCustomAmount: '2M virts',
      virtsSuffix: 'virts',
    },
    about: {
      title: 'ABOUT US',
      subtitle: 'Why Rob Run players choose RobPay (rob-pay.store)',
      introTitle: 'Built by players, for players',
      introBody:
        'RobPay is a dedicated virtual currency store for Rob Run. We focus on transparent pricing, quick checkout in a few clicks, and a built-in ticket system so every question is resolved promptly.',
      pillars: [
        {
          title: 'Fast delivery',
          desc: 'Orders are prioritized as soon as payment is confirmed.',
        },
        {
          title: 'Transparent rate',
          desc: 'The final price is shown upfront with no hidden fees.',
        },
        {
          title: 'Dedicated ticket desk',
          desc: 'Every conversation and status update is tracked inside your ticket.',
        },
      ],
      faqTitle: 'FREQUENTLY ASKED QUESTIONS',
      faqs: [
        {
          q: 'How fast is delivery after placing an order?',
          a: 'Typically 2 to 10 minutes after payment confirmation. Order status updates right inside the Purchases tab.',
        },
        {
          q: 'What should I do if I chose the wrong server?',
          a: 'Open a ticket in Support right away, select "Wrong server", enter your #RP order ID and the right server — our operator will redirect delivery.',
        },
        {
          q: 'Where can I track my support requests?',
          a: 'All tickets, replies, and statuses are available on the Support page.',
        },
      ],
      ctaBuy: 'GO TO PURCHASES',
      ctaSupport: 'CONTACT SUPPORT',
      supportContactsLabel: 'Support & contacts:',
      legalSectionTitle: 'Legal Documentation',
      legalDocs: {
        openBtn: 'Open →',
        termsBtn: 'Terms of Service',
        privacyBtn: 'Privacy Policy',
        cookiesBtn: 'Cookie Policy',
        legalBtn: 'Legal Notice',
        closeBtn: 'Close',
        termsTitle: 'Terms of Service',
        termsText: '1. General Provisions\nThese Terms govern the provision of services by the RobPay store (rob-pay.store) for selling virtual currency (virts) for Rob Run.\n\n2. Orders and Payments\nUsers choose their server, amount, and payment method. All transactions are securely processed in RUB via protected payment gateways.\n\n3. Security and Liability\nWe guarantee privacy of personal data and transaction security. The administration is not responsible for game server outages outside our control.',
        privacyTitle: 'Privacy Policy',
        privacyText: 'This Policy describes what data is collected when using RobPay and how it is protected.\n\nData collected:\nAccount info (login, nickname, verified email), technical identifiers, and transaction history.\n\nHow data is used:\nWe use data for authentication, service operation, abuse prevention, and customer support (araeze67@gmail.com).\n\nData Security:\nAll personal data is stored on secure servers with robust encryption.',
        cookiesTitle: 'Cookie Policy',
        cookiesText: 'RobPay uses cookies and similar technologies to ensure smooth session authentication and user preferences.\n\nBy continuing to use our website, you agree to our use of cookies.',
        legalTitle: 'Legal Notice',
        legalText: 'Information on this page is for informational purposes and may be updated without notice.\n\nLiability:\nRobPay administration is not liable for direct or indirect losses resulting from the use of materials on this site.\n\nFor any inquiries, contact araeze67@gmail.com.',
      },
    },
    account: {
      title: 'CUSTOMER ACCOUNT',
      subtitle: 'Your purchase history, saved Rob Run server, support tickets, and profile settings',
      auth: {
        loginTab: 'Sign In',
        registerTab: 'Register',
        loginTitle: 'Sign in to your buyer account',
        registerTitle: 'Create a buyer account',
        nicknameLabel: 'Nickname',
        nicknamePlaceholder: 'e.g. Korsar_RR',
        loginLabel: 'Login',
        loginPlaceholder: 'Letters & digits, min 3 chars',
        emailLabel: 'Email address',
        emailPlaceholder: 'you@example.com',
        sendCodeBtn: 'Send code',
        resendCodeBtn: 'Resend code',
        codeSentHint: '6-digit verification code sent to your email (valid for 10 min)',
        spamFolderHint: "If you don't receive the code, please check your Spam folder.",
        verifyCodeLabel: 'Verification code (6 digits)',
        verifyCodePlaceholder: '000000',
        serverLabel: 'Default Rob Run server (optional)',
        serverHint: '5 digits, starts with 0',
        passwordLabel: 'Password',
        forgotLink: 'Forgot password?',
        forgotTitle: 'Reset password',
        forgotIdentifierLabel: 'Email or login',
        forgotIdentifierPlaceholder: 'Enter your registered email or login',
        forgotSendBtn: 'SEND 6-DIGIT CODE',
        forgotAlreadyHaveCode: 'I already have a code',
        forgotNewPasswordLabel: 'New password',
        forgotConfirmPasswordLabel: 'Confirm new password',
        forgotPasswordMismatch: 'Passwords do not match.',
        forgotSubmitBtn: 'UPDATE PASSWORD',
        forgotSuccess: 'Password updated. You can now sign in with your new password.',
        backToLoginBtn: 'Back to sign in',
        loginSubmitBtn: 'SIGN IN',
        registerSubmitBtn: 'CREATE ACCOUNT',
        errorInvalid: 'Invalid login or password.',
        errorEmailRequired: 'Enter a valid email and confirm it with the 6-digit code.',
        errorSendCode: 'Failed to send code',
        errorSendCodeNetwork: 'Network error while sending code',
        errorRegisterFailed: 'Registration failed',
        errorResetPassword: 'Failed to update password',
        errorResetPasswordNetwork: 'Network error while resetting password',
        benefitsTitle: 'WHY USE A PERSONAL ACCOUNT',
        benefits: [
          {
            title: 'Keep every order synced',
            desc: 'All orders and receipts stay linked to your account across browsers and devices.',
          },
          {
            title: 'Saved server autofill',
            desc: 'Save your #eu - 0XXXX server once and skip retyping it at checkout.',
          },
          {
            title: 'Personalized support & reviews',
            desc: 'Your nickname appears in ticket threads and verified purchase reviews.',
          },
        ],
      },
      profile: {
        memberSince: 'Member since',
        savedServer: 'Default server',
        noServer: 'Not set',
        logoutBtn: 'Sign Out',
        buyMoreBtn: 'BUY CURRENCY',
        openSupportBtn: 'SUPPORT',
        stats: {
          orders: 'Total orders',
          virtsBought: 'Currency bought',
          totalSpent: 'Total paid',
          activeTickets: 'Active tickets',
        },
        tabs: {
          orders: 'My Orders',
          tickets: 'My Tickets',
          settings: 'Profile Settings',
          roles: 'Role Management',
        },
        ordersEmpty: 'No orders yet. Visit Purchases to place your first order.',
        ticketsEmpty: 'No support tickets yet.',
        settingsTitle: 'Profile details',
        saveProfileBtn: 'SAVE CHANGES',
        savedSuccess: 'Profile updated.',
        passwordSectionTitle: 'Change password',
        currentPasswordLabel: 'Current password',
        newPasswordLabel: 'New password',
        changePasswordBtn: 'UPDATE PASSWORD',
        passwordChangedSuccess: 'Password updated.',
      },
    },
    authNotice: {
      signedInPrefix: 'Signed in to account',
      signedOutPrefix: 'Signed out of account',
    },
    notifications: {
      ticketOpenedPrefix: 'Ticket',
      ticketOpenedSuffix: 'has been opened!',
      urgentTag: 'Urgent',
      newOrderPrefix: 'New order',
      newMessagePrefix: 'New message in ticket',
    },
    footer: {
      prefix: 'Still have questions? Join our Discord server ',
      middle: ' or ',
      supportLink: 'create a support ticket',
      suffix: '!',
    },
    wallet: {
      applePayTitle: 'Apple Pay Checkout',
      googlePayTitle: 'Google Pay Checkout',
      backToOrders: 'Back to orders',
      loadingSession: 'Loading payment session...',
      prepareError: 'Failed to prepare Apple Pay / Google Pay invoice.',
    },
  },
  FR: {
    nav: {
      home: 'Accueil',
      purchases: 'Achats',
      wheel: 'Roue de Fortune',
      support: 'Support',
      reviews: 'Avis',
      about: 'À propos',
      account: 'Mon compte',
    },
    headerAccountBtn: 'Compte',
    navGroupLabel: 'NAVIGATION',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    sidebarDisclaimer: 'RobPay n’est pas affilié à Kefir. Tous les droits sur les contenus du jeu appartiennent à leurs propriétaires respectifs.',
    home: {
      kicker: 'RobPay - Boutique de monnaie virtuelle pour Rob Run',
      headline: 'LA MEILLEURE BOUTIQUE DE MONNAIE VIRTUELLE',
      description:
        'Livraison instantanée de monnaie en jeu pour Rob Run au meilleur taux. Transactions sécurisées, paiements pratiques et support rapide.',
      buyCta: 'ACHETER',
      wheelCta: 'ROUE DE FORTUNE',
      supportCta: 'OUVRIR UN TICKET',
      stepsTitle: 'COMMENT ÇA MARCHE',
      steps: [
        {
          title: '01. Choisissez le montant',
          desc: 'Sélectionnez un pack et indiquez votre serveur Rob Run (#eu - 0....).',
        },
        {
          title: '02. Payez la commande',
          desc: 'Choisissez un moyen de paiement et confirmez le règlement.',
        },
        {
          title: '03. Recevez vos crédits',
          desc: 'Livraison en quelques minutes. Le système de tickets reste disponible à tout moment.',
        },
      ],
      whyBuyTitle: 'POURQUOI ACHETER VOS VIRTS CHEZ NOUS ?',
      whyBuySubtitle:
        'RobPay est conçu pour les joueurs de Rob Run : gagnez du temps, bénéficiez des meilleurs tarifs et profitez d’une sécurité totale.',
      whyBuyCta: 'COMMANDER MAINTENANT',
      whyBuyReasons: [
        {
          id: 'safety',
          title: '100% sécurisé et sans risque de ban',
          desc: 'Transferts effectués uniquement par des mécaniques de jeu légitimes sans glitch ni triche. Votre compte Rob Run est entièrement préservé.',
          tag: 'Sécurité',
        },
        {
          id: 'time',
          title: 'Économisez des centaines d’heures',
          desc: 'Oubliez le farm répétitif et les tâches rébarbatives. Débloquez immédiatement votre capital pour acquérir les meilleurs véhicules et équipements.',
          tag: 'Gain de temps',
        },
        {
          id: 'rate',
          title: 'Tarifs transparents sans frais cachés',
          desc: 'L’un des meilleurs taux du marché, des prix fixes sans mauvaise surprise et des remises grâce à nos codes promotionnels.',
          tag: 'Meilleur prix',
        },
        {
          id: 'instant',
          title: 'Livraison express et ticket privé',
          desc: 'Dès votre paiement validé, un canal direct avec un opérateur s’ouvre pour vous remettre vos virts dans les plus brefs délais.',
          tag: 'Rapidité',
        },
        {
          id: 'support',
          title: 'Support dédié 24h/24 et 7j/7',
          desc: 'Une équipe réactive toujours disponible pour répondre à vos interrogations sur votre serveur ou votre commande.',
          tag: 'Support 24/7',
        },
        {
          id: 'profile',
          title: 'Espace client et historique d’achats',
          desc: 'Tous vos reçus, justificatifs de paiement et avantages fidélité sont conservés en toute sécurité dans votre profil.',
          tag: 'Praticité',
        },
      ],
    },
    purchases: {
      title: 'ACHATS ET COMMANDES',
      subtitle: 'Choisissez un pack et indiquez le nom de votre serveur Rob Run',
      catalogTabs: {
        virts: 'Crédits',
        starterPacks: 'Starter Packs',
      },
      starterPacks: {
        tierTabs: ['Tier 1', 'Tier 2', 'Tier 3'],
        tierTitlePrefix: 'Starter Pack',
        soonBadge: 'Bientôt disponible',
        bundleBadge: 'Pack complet',
        includesLabel: 'Contenu du pack :',
        pairOfKeys: 'Paire de clés',
        plotDocs: ['Document de terrain Niveau 1', 'Document de terrain Niveau 2', 'Document de terrain Niveau 3'],
        tier1Desc: 'Un choix idéal pour bien débuter sur Rob Run : tout le nécessaire pour sécuriser un terrain et lancer vos gains rapidement.',
        tier2Desc: 'Le pack équilibré pour progresser vite : une solide réserve de crédits, un véhicule rapide et un meilleur potentiel de farm.',
        tier3Desc: 'Le pack ultime pour dominer d’entrée : un capital maximal, un SUV de prestige et les meilleures conditions dès la première minute.',
        buyBtn: 'ACHETER',
        prices: ['800 ₽', '2 850 ₽', '11 200 ₽'],
      },
      selectPackage: 'Packs populaires',
      customAmount: 'Montant personnalisé (K)',
      serverLabel: 'Nom du serveur',
      serverPlaceholder: '01234',
      serverHint: '5 chiffres commençant par 0',
      paymentLabel: 'Moyen de paiement',
      totalLabel: 'Total à payer',
      buyButton: 'COMMANDER',
      payOrderBtn: 'PAYER LA COMMANDE',
      checkPaymentBtn: 'Vérifier',
      checkPaymentTitle: 'Vérifier le statut du paiement',
      leaveReviewBtn: 'Laisser un avis',
      reviewedTag: 'Avis publié',
      historyTitle: 'HISTORIQUE DES ACHATS',
      emptyHistory: 'Aucune commande pour le moment.',
      statusCompleted: 'Payé et livré',
      statusProcessing: 'En attente de paiement',
      statusExpired: 'Inactif / Expiré',
      expiresInPrefix: 'Temps restant',
      deleteOrderBtn: 'Supprimer',
      copied: 'Copié',
      copyId: 'Copier',
      askSupport: 'Aide commande',
      virtsUnit: 'crédits',
      minAmountHint: 'min 500K',
      errorMinAmount: 'L’achat minimum est de 500K crédits',
      errorServer: 'Saisissez 5 chiffres commençant par 0 (ex : #eu - 01234)',
      authRequiredTitle: 'Connectez-vous pour acheter des crédits',
      authRequiredDesc:
        'La création et le paiement des commandes nécessitent une connexion à votre espace client afin de conserver votre historique.',
      authRequiredBtn: 'ACCÉDER AU COMPTE',
      orderChatTitle: 'Chat support commande',
      openChatBtn: 'Aller au chat commande',
      chatHistoryBtn: 'Historique du chat',
      openInSupportBtn: 'Ouvrir dans Support',
      closeChatBtn: 'Réduire',
      chatPlaceholder: 'Écrivez votre pseudo ou message au support...',
      sendChatBtn: 'Envoyer',
      checkoutModal: {
        title: 'Paiement de la commande',
        tabs: {
          cards: 'Cartes',
          crypto: 'Crypto',
          skins: 'Skins',
        },
        methodsFor: 'Moyens de paiement pour',
        popularTag: 'Populaire',
        amountTitle: 'Montant à payer',
        minPrefix: 'Min.',
        promoTitle: 'Vous avez un code promo ?',
        promoPlaceholder: 'Entrez le code promo',
        promoApply: 'Appliquer',
        promoRemove: 'Retirer',
        promoApplied: 'Code promo appliqué',
        promoInvalid: 'Code invalide (essayez ROBPAY10)',
        termsLabel: 'J’ai plus de 18 ans et j’accepte les conditions et la politique de remboursement.',
        termsError: 'Veuillez accepter les conditions avant de payer.',
        youReceive: 'Vous recevrez',
        payBtnPrefix: 'Payer',
        processingBtn: 'Création de la facture...',
        footerNote: 'Paiement sécurisé via {gateway} · Chat de livraison ouvert après paiement',
        gateways: {
          cactuspay: 'CactusPay',
          paypal: 'PayPal',
        },
        uahPaypalHint: 'Les paiements en UAH via PayPal passent par PayPal en USD au taux de votre banque.',
        orderCreatedFallback: 'Commande créée et enregistrée dans l’historique',
        goToHistoryBtn: 'Voir l’historique',
        invoiceReadyTitle: 'Facture {gateway} créée',
        invoiceReadyDesc: 'Ouvrez la page de paiement {gateway}, effectuez le règlement puis cliquez sur « Vérifier le paiement ».',
        openPayPageBtn: 'Payer via {gateway}',
        checkPayStatusBtn: 'Vérifier le paiement',
        checkingPayBtn: 'Vérification...',
        paymentStillWaiting: 'Le paiement n’est pas encore confirmé. Finalisez-le sur {gateway} puis vérifiez.',
        paymentWindowHint: 'Vous disposez de 10 minutes pour payer avant que la commande devienne inactive.',
        wheelRewardsTitle: 'Vos prix de la Roue',
        wheelUseDiscount: 'Appliquer',
        wheelBonusLabel: 'Bonus virts',
        wheelBonusApplied: 'Activé',
        wheelBonusRemove: 'Retirer',
        closeModalAria: 'Fermer la fenêtre de paiement',
      },
    },
    wheel: {
      kicker: 'Événement d’Hiver · RobPay',
      title: 'ROUE DE LA FORTUNE',
      subtitle:
        'Tournez la roue festive toutes les 24 heures ou obtenez un tour bonus après chaque commande payée. Gagnez jusqu’à -25% et +1 000 000 de virts.',
      spinBtn: 'TOURNER LA ROUE',
      spinningBtn: 'ROTATION...',
      cooldownPrefix: 'DISPONIBLE DANS',
      authRequiredBtn: 'SE CONNECTER POUR JOUER',
      authHint: 'Connexion requise',
      authRequiredDesc: 'Connectez-vous pour enregistrer vos codes promo et bonus de virts.',
      bonusSpinsLabel: 'Tours bonus',
      freeSpinReady: 'Tour gratuit quotidien prêt',
      nextFreeSpinIn: 'Prochain tour gratuit dans',
      orderBonusRule: '+1 tour par commande payée',
      soundOn: 'Son activé',
      soundOff: 'Son coupé',
      ownerResetBtn: 'Réinitialiser',
      spinFailedError: 'Impossible de lancer la roue. Réessayez plus tard.',
      winHeading: 'Félicitations !',
      personalCodeLabel: 'Code promo personnel',
      copyBtn: 'Copier',
      copied: 'Copié',
      useInShopBtn: 'ALLER À LA BOUTIQUE',
      myRewardsTitle: 'Mes récompenses',
      activeCountSuffix: 'actif(s)',
      emptyRewards: 'Aucune récompense active — lancez la roue pour débloquer des remises ou des virts !',
      autoBonusHint: 'S’attache à votre prochaine commande en 1 clic',
      applyToOrderBtn: 'Utiliser',
      usedTag: 'Utilisé',
      recentWinnersTitle: 'Derniers gagnants',
      recentEmpty: 'Soyez le premier à tourner la roue !',
      sectorTypes: {
        discount: 'REMISE',
        virts: 'VIRTS',
        spin: 'BONUS',
      },
      bonusUsedBadge: 'BONUS UTILISÉ',
      bonusUsedBtn: 'Bonus déjà utilisé',
      deleteWinnersBtn: 'Effacer',
      burnModalTitle: 'Le bonus non utilisé sera perdu !',
      burnModalDesc: 'Vous avez un bonus non utilisé du tour précédent. En relançant la roue, ce bonus sera écrasé et perdu. Voulez-vous vraiment tourner ?',
      burnModalCancel: 'Annuler (garder)',
      burnModalConfirm: 'Tourner (perdre le bonus)',
      prizes: {
        'disc-5': { shortLabel: '-5%', title: 'Remise 5%', subtitle: 'Code promo personnel sur commande' },
        'bonus-100k': { shortLabel: '+100K', title: '+100 000 crédits', subtitle: '+100K crédits dès 500K commandés' },
        'disc-10': { shortLabel: '-10%', title: 'Remise 10%', subtitle: 'Code promo personnel sur commande' },
        'extra-spin': { shortLabel: '+1 TOUR', title: 'Tour bonus', subtitle: 'Un tour supplémentaire immédiat' },
        'bonus-250k': { shortLabel: '+250K', title: '+250 000 crédits', subtitle: '+250K crédits dès 1M commandé' },
        'disc-15': { shortLabel: '-15%', title: 'Remise 15%', subtitle: 'Coupon spécial fêtes avantageux' },
        'bonus-500k': { shortLabel: '+500K', title: '+500 000 crédits', subtitle: '+500K crédits dès 1,5M commandés' },
        'disc-20': { shortLabel: '-20%', title: 'Remise 20%', subtitle: 'Réduction festive sur commande' },
        'bonus-1m': { shortLabel: '+1M', title: 'Jackpot +1 000 000', subtitle: '+1M crédits dès 2M commandés' },
        'disc-25': { shortLabel: '-25%', title: 'Remise VIP 25%', subtitle: 'Coupon de réduction maximal' },
      },
    },
    support: {
      title: 'SUPPORT · SYSTÈME DE TICKETS',
      subtitle: 'Créez un ticket et échangez directement avec notre équipe',
      newTicketBtn: 'NOUVEAU TICKET',
      cancelBtn: 'Annuler',
      authRequiredTitle: 'Connectez-vous pour créer un ticket de support',
      authRequiredDesc: 'La création de tickets nécessite une connexion à votre espace client afin de retrouver vos échanges et commandes.',
      authRequiredBtn: 'ACCÉDER AU COMPTE',
      buyerLabel: 'Acheteur',
      filters: {
        all: 'Tous',
        open: 'Ouverts',
        in_progress: 'En cours',
        closed: 'Fermés',
      },
      statusLabels: {
        open: 'Ouvert',
        in_progress: 'En cours',
        closed: 'Fermé',
      },
      priorityLabels: {
        normal: 'Normal',
        urgent: 'Urgent',
      },
      form: {
        heading: 'Nouveau ticket de support',
        subjectLabel: 'Sujet',
        subjectPlaceholder: 'Décrivez brièvement le problème',
        categoryLabel: 'Catégorie',
        categories: ['Livraison non reçue', 'Erreur de serveur', 'Problème de paiement', 'Autre'],
        orderIdLabel: 'Numéro de commande',
        orderIdPlaceholder: 'Ex : #RP-1042',
        priorityLabel: 'Priorité',
        messageLabel: 'Description détaillée',
        messagePlaceholder: 'Précisez le serveur et les détails de votre demande...',
        submitBtn: 'ENVOYER LE TICKET',
        validationError: 'Veuillez remplir le sujet et le message.',
      },
      emptyTickets: 'Aucun ticket dans cette catégorie.',
      selectPrompt: 'Sélectionnez un ticket ou créez-en un nouveau.',
      replyPlaceholder: 'Écrire une réponse...',
      staffReplyPlaceholder: 'Répondre en tant que Support RobPay...',
      sendBtn: 'Envoyer',
      closeTicketBtn: 'Fermer',
      reopenTicketBtn: 'Rouvrir',
      markPaidBtn: 'Commande payée',
      markPaidDone: 'Paiement confirmé',
      soundOn: 'Son tickets : activé',
      soundOff: 'Son tickets : coupé',
      deleteTicketBtn: 'Supprimer',
      deleteConfirmLabel: 'Supprimer ?',
      deleteConfirmYes: 'Oui',
      deleteConfirmNo: 'Non',
      youLabel: 'Vous',
      supportLabel: 'Support RobPay',
      autoReply: 'Ticket enregistré sur RobPay. Un agent va vous répondre ici très rapidement.',
      staff: {
        loginBtn: 'Connexion personnel',
        logoutBtn: 'Déconnexion',
        activePrefix: 'Connecté en tant que',
        roles: {
          owner: 'Propriétaire',
          admin: 'Administrateur',
          staff: 'Personnel',
          user: 'Utilisateur (sans rôle)',
        },
        setupTitle: 'Créer votre compte principal',
        setupDesc: 'Configurez votre compte propriétaire une seule fois pour gérer le personnel et les admins.',
        setupBtn: 'CRÉER MON COMPTE',
        panelTitle: 'Connexion personnel RobPay',
        nicknameLabel: 'Pseudo (affiché dans les tickets)',
        loginLabel: 'Identifiant',
        passwordLabel: 'Mot de passe',
        submitBtn: 'SE CONNECTER',
        teamTitle: 'Gestion des rôles',
        teamToggleShow: 'Gérer les rôles',
        teamToggleHide: 'Masquer',
        addMemberTitle: 'Ajouter un compte',
        roleLabel: 'Rôle',
        createAccountBtn: 'CRÉER LE COMPTE',
        deleteBtn: 'Supprimer',
        errorInvalid: 'Identifiant ou mot de passe incorrect.',
        replyHint: 'Statut :',
        assignTitle: 'Attribuer ou modifier un rôle',
        assignHintOwner: 'En tant que Propriétaire, vous pouvez attribuer les rôles Propriétaire, Administrateur et Personnel.',
        assignHintAdmin: 'En tant qu’Administrateur, vous pouvez attribuer ou retirer le rôle Personnel.',
        assignLoginPlaceholder: 'Identifiant de l’utilisateur',
        assignBtn: 'APPLIQUER',
        assignSuccess: 'Rôle mis à jour.',
        usersListTitle: 'Utilisateurs inscrits',
        usersEmpty: 'Aucun utilisateur inscrit.',
        searchPlaceholder: 'Rechercher par identifiant ou pseudo...',
        protectedOwnerLabel: 'Propriétaire principal',
        selfLabel: 'Vous',
        removeRoleBtn: 'Retirer le rôle',
        promos: {
          sectionTitle: 'Gestion des codes promo',
          sectionDesc: 'Créez, modifiez ou désactivez les codes promotionnels utilisés lors du paiement.',
          createTitle: 'Nouveau code promo',
          codeLabel: 'Code',
          codePlaceholder: 'Ex : VIP20',
          discountLabel: 'Réduction (%)',
          maxUsesLabel: 'Limite',
          maxUsesPlaceholder: 'Illimité',
          createBtn: 'CRÉER',
          saveBtn: 'Enregistrer',
          cancelBtn: 'Annuler',
          editBtn: 'Modifier',
          deleteBtn: 'Supprimer',
          activeLabel: 'Actif',
          pausedLabel: 'Désactivé',
          unlimitedLabel: '∞',
          usesLabel: 'Utilisé',
          emptyList: 'Aucun code promo.',
          createdSuccess: 'Code promo créé.',
          updatedSuccess: 'Code promo mis à jour.',
        },
      },
    },
    reviews: {
      title: 'AVIS CLIENTS',
      subtitle: 'Avis vérifiés — réservé aux commandes déjà payées',
      avgRating: 'Note moyenne',
      totalReviews: 'Total des avis',
      emptyList: 'Aucun avis pour le moment.',
      lockedTitle: 'Vous pouvez laisser un avis uniquement après paiement',
      lockedDesc: 'Passez et payez une commande dans Achats pour débloquer le formulaire.',
      lockedAllReviewed: 'Vous avez déjà évalué toutes vos commandes payées.',
      goToPurchasesBtn: 'ALLER AUX ACHATS',
      formTitle: 'Laisser un avis sur une commande payée',
      selectOrderLabel: 'Commande payée',
      ratingLabel: 'Note',
      textLabel: 'Votre avis',
      textPlaceholder: 'Partagez votre expérience...',
      submitBtn: 'PUBLIER',
      ownerFormTitle: 'Créer un avis (Propriétaire)',
      ownerAuthorLabel: 'Pseudo du client',
      ownerAuthorPlaceholder: 'Ex : Korsar_RR',
      ownerServerLabel: 'Serveur (optionnel)',
      ownerServerPlaceholder: '#eu - 01234',
      ownerAmountLabel: 'Montant',
      ownerAmountPlaceholder: 'Ex : 2M virts',
      ownerOrderIdLabel: 'N° de commande (optionnel)',
      ownerOrderIdPlaceholder: 'Auto (#RP-...)',
      ownerSubmitBtn: 'CRÉER L’AVIS',
      replyBtn: 'Répondre à l’avis',
      editReplyBtn: 'Modifier la réponse',
      replyPlaceholder: 'Rédigez une réponse officielle...',
      replySendBtn: 'Envoyer',
      replyCancelBtn: 'Annuler',
      replyBadgeOwner: 'Réponse du propriétaire',
      replyBadgeAdmin: 'Réponse de l’administrateur',
      errorEmptyText: 'Veuillez rédiger votre avis.',
      errorCustomValidation: 'Indiquez un pseudo (2 caractères min.) et un texte d’avis.',
      errorCustomCreateFailed: 'Impossible de créer l’avis',
      errorReplyEmpty: 'Veuillez saisir une réponse.',
      errorReplyFailed: 'Impossible d’envoyer la réponse',
      deleteReviewTitle: 'Supprimer l’avis',
      defaultCustomAmount: '2M crédits',
      virtsSuffix: 'crédits',
    },
    about: {
      title: 'À PROPOS DE NOUS',
      subtitle: 'Pourquoi choisir RobPay (rob-pay.store)',
      introTitle: 'Conçu pour les joueurs de Rob Run',
      introBody:
        'RobPay est une boutique dédiée à la monnaie virtuelle de Rob Run, avec des tarifs transparents, une livraison rapide et un support par tickets.',
      pillars: [
        { title: 'Livraison rapide', desc: 'Traitement prioritaire dès confirmation du paiement.' },
        { title: 'Tarifs clairs', desc: 'Aucun frais caché lors de la commande.' },
        { title: 'Support par tickets', desc: 'Suivi complet de chaque demande.' },
      ],
      faqTitle: 'QUESTIONS FRÉQUENTES',
      faqs: [
        {
          q: 'Quel est le délai de livraison ?',
          a: 'Généralement entre 2 et 10 minutes après confirmation.',
        },
        {
          q: 'Que faire si je me suis trompé de serveur ?',
          a: 'Ouvrez un ticket dans la section Support avec votre numéro de commande (#RP-...) et le bon serveur.',
        },
        {
          q: 'Où suivre le statut de mes demandes ?',
          a: 'Tous vos tickets, réponses et statuts (Ouvert, En cours, Fermé) sont accessibles sur la page Support.',
        },
      ],
      ctaBuy: 'VOIR LES PACKS',
      ctaSupport: 'CONTACTER LE SUPPORT',
      supportContactsLabel: 'Support et contacts :',
      legalSectionTitle: 'Documentation légale',
      legalDocs: {
        openBtn: 'Ouvrir →',
        termsBtn: "Conditions d'utilisation",
        privacyBtn: 'Politique de confidentialité',
        cookiesBtn: 'Politique relative aux cookies',
        legalBtn: 'Mentions légales',
        closeBtn: 'Fermer',
        termsTitle: "Conditions d'utilisation",
        termsText: "Ces conditions régissent la fourniture des services de la boutique RobPay pour la vente de monnaie virtuelle.\n\nCommandes et paiements :\nLes utilisateurs choisissent leur serveur, montant et méthode de paiement en toute sécurité.\n\nSécurité et responsabilité :\nNous garantissons la confidentialité des données personnelles.",
        privacyTitle: 'Politique de confidentialité',
        privacyText: "Cette politique décrit les données collectées lors de l'utilisation de RobPay et leur protection.\n\nDonnées collectées : identifiants, email vérifié, historique.\n\nContact support : araeze67@gmail.com.",
        cookiesTitle: 'Politique relative aux cookies',
        cookiesText: "RobPay utilise des cookies pour assurer une authentification fluide et conserver vos préférences.",
        legalTitle: 'Mentions légales',
        legalText: "Informations légales et responsabilités. Pour toute question, contactez araeze67@gmail.com.",
      },
    },
    account: {
      title: 'ESPACE CLIENT',
      subtitle: 'Historique de vos achats, serveur Rob Run enregistré, tickets et profil',
      auth: {
        loginTab: 'Connexion',
        registerTab: 'Inscription',
        loginTitle: 'Connexion à votre compte client',
        registerTitle: 'Créer un compte client',
        nicknameLabel: 'Votre pseudo',
        nicknamePlaceholder: 'Ex : Korsar_RR',
        loginLabel: 'Identifiant',
        loginPlaceholder: 'Lettres et chiffres, min 3 car.',
        emailLabel: 'Adresse e-mail',
        emailPlaceholder: 'vous@exemple.com',
        sendCodeBtn: 'Envoyer le code',
        resendCodeBtn: 'Renvoyer',
        codeSentHint: 'Un code à 6 chiffres a été envoyé (valable 10 min)',
        spamFolderHint: 'Si vous ne recevez pas le code, vérifiez votre dossier Spam.',
        verifyCodeLabel: 'Code de vérification (6 chiffres)',
        verifyCodePlaceholder: '000000',
        serverLabel: 'Serveur Rob Run par défaut (optionnel)',
        serverHint: '5 chiffres, dès 0',
        passwordLabel: 'Mot de passe',
        forgotLink: 'Mot de passe oublié ?',
        forgotTitle: 'Réinitialiser le mot de passe',
        forgotIdentifierLabel: 'E-mail ou identifiant',
        forgotIdentifierPlaceholder: 'Saisissez votre e-mail ou identifiant',
        forgotSendBtn: 'ENVOYER LE CODE À 6 CHIFFRES',
        forgotAlreadyHaveCode: 'J’ai déjà un code',
        forgotNewPasswordLabel: 'Nouveau mot de passe',
        forgotConfirmPasswordLabel: 'Confirmez le mot de passe',
        forgotPasswordMismatch: 'Les mots de passe ne correspondent pas.',
        forgotSubmitBtn: 'ENREGISTRER LE MOT DE PASSE',
        forgotSuccess: 'Mot de passe mis à jour. Vous pouvez maintenant vous connecter.',
        backToLoginBtn: 'Retour à la connexion',
        loginSubmitBtn: 'SE CONNECTER',
        registerSubmitBtn: 'CRÉER MON COMPTE',
        errorInvalid: 'Identifiant ou mot de passe incorrect.',
        errorEmailRequired: 'Saisissez un e-mail valide et confirmez-le avec le code à 6 chiffres.',
        errorSendCode: 'Impossible d’envoyer le code',
        errorSendCodeNetwork: 'Erreur réseau lors de l’envoi du code',
        errorRegisterFailed: 'Échec de l’inscription',
        errorResetPassword: 'Impossible de mettre à jour le mot de passe',
        errorResetPasswordNetwork: 'Erreur réseau lors de la réinitialisation',
        benefitsTitle: 'AVANTAGES DU COMPTE CLIENT',
        benefits: [
          {
            title: 'Historique centralisé',
            desc: 'Retrouvez vos commandes sur n’importe quel appareil.',
          },
          {
            title: 'Serveur pré-rempli',
            desc: 'Enregistrez votre serveur (#eu - 0XXXX) pour commander plus vite.',
          },
          {
            title: 'Tickets & avis personnalisés',
            desc: 'Votre pseudo apparaît dans vos échanges avec le support.',
          },
        ],
      },
      profile: {
        memberSince: 'Membre depuis',
        savedServer: 'Serveur par défaut',
        noServer: 'Non défini',
        logoutBtn: 'Déconnexion',
        buyMoreBtn: 'ACHETER',
        openSupportBtn: 'SUPPORT',
        stats: {
          orders: 'Commandes',
          virtsBought: 'Crédits achetés',
          totalSpent: 'Total payé',
          activeTickets: 'Tickets actifs',
        },
        tabs: {
          orders: 'Mes commandes',
          tickets: 'Mes tickets',
          settings: 'Paramètres',
          roles: 'Gestion des rôles',
        },
        ordersEmpty: 'Aucune commande pour le moment.',
        ticketsEmpty: 'Aucun ticket pour le moment.',
        settingsTitle: 'Informations du profil',
        saveProfileBtn: 'ENREGISTRER',
        savedSuccess: 'Profil mis à jour.',
        passwordSectionTitle: 'Changer le mot de passe',
        currentPasswordLabel: 'Mot de passe actuel',
        newPasswordLabel: 'Nouveau mot de passe',
        changePasswordBtn: 'METTRE À JOUR',
        passwordChangedSuccess: 'Mot de passe modifié.',
      },
    },
    authNotice: {
      signedInPrefix: 'Connecté au compte',
      signedOutPrefix: 'Déconnecté du compte',
    },
    notifications: {
      ticketOpenedPrefix: 'Ticket',
      ticketOpenedSuffix: 'a été ouvert !',
      urgentTag: 'Urgent',
      newOrderPrefix: 'Nouvelle commande',
      newMessagePrefix: 'Nouveau message dans le ticket',
    },
    footer: {
      prefix: 'Des questions ? Rejoignez notre serveur Discord ',
      middle: ' ou ',
      supportLink: 'créez un ticket de support',
      suffix: ' !',
    },
    wallet: {
      applePayTitle: 'Paiement Apple Pay',
      googlePayTitle: 'Paiement Google Pay',
      backToOrders: 'Retour aux commandes',
      loadingSession: 'Chargement de la session de paiement...',
      prepareError: 'Impossible de préparer la facture Apple Pay / Google Pay.',
    },
  },
  DE: {
    nav: {
      home: 'Startseite',
      purchases: 'Einkäufe',
      wheel: 'Glücksrad',
      support: 'Support',
      reviews: 'Bewertungen',
      about: 'Über uns',
      account: 'Kundenkonto',
    },
    headerAccountBtn: 'Konto',
    navGroupLabel: 'NAVIGATION',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
    sidebarDisclaimer: 'RobPay steht in keiner Verbindung zu Kefir. Alle Rechte an Spielinhalten liegen bei den jeweiligen Rechteinhabern.',
    home: {
      kicker: 'RobPay - Shop für virtuelle Währung in Rob Run',
      headline: 'DER BESTE SHOP FÜR VIRTUELLE WÄHRUNG',
      description:
        'Sofortige Lieferung von Spielwährung für Rob Run zum besten Kurs. Sichere Transaktionen, bequeme Zahlungsmethoden und schneller Support.',
      buyCta: 'KAUFEN',
      wheelCta: 'GLÜCKSRAD',
      supportCta: 'TICKET ÖFFNEN',
      stepsTitle: 'SO FUNKTIONIERT ES',
      steps: [
        {
          title: '01. Menge wählen',
          desc: 'Wählen Sie ein Paket und geben Sie Ihren Rob Run-Server (#eu - 0....) ein.',
        },
        {
          title: '02. Bestellen & bezahlen',
          desc: 'Wählen Sie eine Zahlungsart und bestätigen Sie die Zahlung.',
        },
        {
          title: '03. Erhalten',
          desc: 'Die Lieferung erfolgt in wenigen Minuten. Bei Fragen hilft unser Ticket-System.',
        },
      ],
      whyBuyTitle: 'WARUM VIRTS BEI UNS KAUFEN?',
      whyBuySubtitle:
        'RobPay wurde für Rob Run-Spieler entwickelt: Zeit sparen, absolute Kontosicherheit und die besten Wechselkurse auf dem Markt.',
      whyBuyCta: 'JETZT VIRTS KAUFEN',
      whyBuyReasons: [
        {
          id: 'safety',
          title: '100% sicher ohne Ban-Risiko',
          desc: 'Übertragung ausschließlich über reguläre Spielmechaniken ohne Cheats oder Glitches. Ihr Rob Run Account bleibt vollkommen geschützt.',
          tag: 'Sicherheit',
        },
        {
          id: 'time',
          title: 'Hunderte Stunden Farming sparen',
          desc: 'Kein zeitraubendes Grinden mehr. Holen Sie sich sofort Kapital für Top-Fahrzeuge, Ausrüstung und Immobilien im Spiel.',
          tag: 'Zeitersparnis',
        },
        {
          id: 'rate',
          title: 'Faire Preise ohne versteckte Gebühren',
          desc: 'Transparente Wechselkurse, keine unerwarteten Aufschläge beim Bezahlen sowie Extra-Rabatte über Gutscheincodes.',
          tag: 'Bester Kurs',
        },
        {
          id: 'instant',
          title: 'Sofortige Übergabe & Ticket-Chat',
          desc: 'Direkt nach der Zahlung öffnet sich ein privater Support-Chat zur schnellen Übergabe Ihrer Spielwährung.',
          tag: 'Schnelligkeit',
        },
        {
          id: 'support',
          title: '24/7 Live-Kundenservice',
          desc: 'Unser hilfsbereites Support-Team steht Ihnen rund um die Uhr bei allen Fragen zu Servern und Bestellungen zur Seite.',
          tag: 'Support 24/7',
        },
        {
          id: 'profile',
          title: 'Kundenkonto & Bestellhistorie',
          desc: 'Alle Quittungen, Rechnungsnummern und Rabatte bleiben übersichtlich in Ihrem persönlichen Profil gespeichert.',
          tag: 'Komfort',
        },
      ],
    },
    purchases: {
      title: 'EINKÄUFE & BESTELLUNG',
      subtitle: 'Wählen Sie ein Paket und geben Sie den Namen Ihres Rob Run-Servers ein',
      catalogTabs: {
        virts: 'Credits',
        starterPacks: 'Starter-Packs',
      },
      starterPacks: {
        tierTabs: ['Tier 1', 'Tier 2', 'Tier 3'],
        tierTitlePrefix: 'Starter-Pack',
        soonBadge: 'Demnächst',
        bundleBadge: 'Komplettes Set',
        includesLabel: 'Im Paket enthalten:',
        pairOfKeys: 'Schlüsselpaar',
        plotDocs: ['Grundstücksdokument Stufe 1', 'Grundstücksdokument Stufe 2', 'Grundstücksdokument Stufe 3'],
        tier1Desc: 'Die ideale Wahl für einen sicheren Start in Rob Run: Alles Nötige, um direkt ein Grundstück zu sichern und Kapital aufzubauen.',
        tier2Desc: 'Optimales Upgrade für schnellen Fortschritt: Starke Geldreserve, schnelles Fahrzeug und deutlich bessere Farm-Möglichkeiten.',
        tier3Desc: 'Das Top-Paket für volle Dominanz: Maximales Budget, ein Flaggschiff-SUV und die besten Bedingungen ab der ersten Minute.',
        buyBtn: 'KAUFEN',
        prices: ['800 ₽', '2.850 ₽', '11.200 ₽'],
      },
      selectPackage: 'Beliebte Pakete',
      customAmount: 'Eigene Menge (Tsd.)',
      serverLabel: 'Servername',
      serverPlaceholder: '01234',
      serverHint: '5 Ziffern, beginnt mit 0',
      paymentLabel: 'Zahlungsmethode',
      totalLabel: 'Gesamtbetrag',
      buyButton: 'BESTELLEN',
      payOrderBtn: 'JETZT BEZAHLEN',
      checkPaymentBtn: 'Prüfen',
      checkPaymentTitle: 'Zahlungsstatus prüfen',
      leaveReviewBtn: 'Bewerten',
      reviewedTag: 'Bewertet',
      historyTitle: 'BESTELLVERLAUF',
      emptyHistory: 'Noch keine Bestellungen vorhanden.',
      statusCompleted: 'Bezahlt & Geliefert',
      statusProcessing: 'Wartet auf Zahlung',
      statusExpired: 'Inaktiv / Abgelaufen',
      expiresInPrefix: 'Restzeit',
      deleteOrderBtn: 'Löschen',
      copied: 'Kopiert',
      copyId: 'ID kopieren',
      askSupport: 'Support fragen',
      virtsUnit: 'Credits',
      minAmountHint: 'ab 500K',
      errorMinAmount: 'Der Mindestkauf beträgt 500K Credits',
      errorServer: '5 Ziffern beginnend mit 0 eingeben (z. B. #eu - 01234)',
      authRequiredTitle: 'Melden Sie sich an, um Credits zu kaufen',
      authRequiredDesc:
        'Bestellungen und Zahlungen sind nur nach Anmeldung im Kundenkonto möglich, damit Ihre Käufe Ihrem Profil zugeordnet bleiben.',
      authRequiredBtn: 'ZUM KUNDENKONTO',
      orderChatTitle: 'Support-Chat zur Bestellung',
      openChatBtn: 'Zum Bestell-Chat',
      chatHistoryBtn: 'Chatverlauf',
      openInSupportBtn: 'Im Support öffnen',
      closeChatBtn: 'Ausblenden',
      chatPlaceholder: 'Schreiben Sie Ihren Nicknamen oder eine Nachricht...',
      sendChatBtn: 'Senden',
      checkoutModal: {
        title: 'Bestellung & Zahlung',
        tabs: {
          cards: 'Karten',
          crypto: 'Krypto',
          skins: 'Skins',
        },
        methodsFor: 'Zahlungsarten für',
        popularTag: 'Beliebt',
        amountTitle: 'Zahlungsbetrag',
        minPrefix: 'Min.',
        promoTitle: 'Haben Sie einen Promocode?',
        promoPlaceholder: 'Promocode eingeben',
        promoApply: 'Anwenden',
        promoRemove: 'Entfernen',
        promoApplied: 'Promocode angewendet',
        promoInvalid: 'Promocode ungültig (z. B. ROBPAY10)',
        termsLabel: 'Ich bin über 18 Jahre alt und akzeptiere die Bedingungen und Rückerstattungsrichtlinien.',
        termsError: 'Bitte bestätigen Sie die Bedingungen vor der Zahlung.',
        youReceive: 'Sie erhalten',
        payBtnPrefix: 'Bezahlen',
        processingBtn: 'Rechnung wird erstellt...',
        footerNote: 'Sichere Zahlung über {gateway} · Liefer-Chat öffnet nach Zahlung',
        gateways: {
          cactuspay: 'CactusPay',
          paypal: 'PayPal',
        },
        uahPaypalHint: 'UAH-Zahlungen über PayPal laufen über PayPal in USD zum Kurs Ihrer Bank.',
        orderCreatedFallback: 'Bestellung erstellt und im Verlauf gespeichert',
        goToHistoryBtn: 'Zum Bestellverlauf',
        invoiceReadyTitle: '{gateway}-Rechnung erstellt',
        invoiceReadyDesc: 'Öffnen Sie die {gateway}-Zahlungsseite, schließen Sie die Zahlung ab und klicken Sie auf „Zahlung prüfen“.',
        openPayPageBtn: 'Mit {gateway} bezahlen',
        checkPayStatusBtn: 'Zahlung prüfen',
        checkingPayBtn: 'Prüfung...',
        paymentStillWaiting: 'Zahlung noch nicht eingegangen. Schließen Sie die Zahlung auf {gateway} ab und prüfen Sie erneut.',
        paymentWindowHint: 'Sie haben 10 Minuten Zeit für die Zahlung, bevor die Bestellung inaktiv wird.',
        wheelRewardsTitle: 'Ihre Glücksrad-Gewinne',
        wheelUseDiscount: 'Anwenden',
        wheelBonusLabel: 'Virts-Bonus',
        wheelBonusApplied: 'Aktiviert',
        wheelBonusRemove: 'Entfernen',
        closeModalAria: 'Zahlungsfenster schließen',
      },
    },
    wheel: {
      kicker: 'Winter-Event · RobPay',
      title: 'GLÜCKSRAD',
      subtitle:
        'Drehen Sie das festliche Rad alle 24 Stunden oder sichern Sie sich einen Bonus-Dreh pro abgeschlossener Bestellung. Gewinnen Sie bis zu 25% Rabatt und +1.000.000 Virts.',
      spinBtn: 'RAD DREHEN',
      spinningBtn: 'DREHT...',
      cooldownPrefix: 'VERFÜGBAR IN',
      authRequiredBtn: 'ANMELDEN & DREHEN',
      authHint: 'Anmeldung erforderlich',
      authRequiredDesc: 'Melden Sie sich an, um gewonnene Rabattcodes und Virts-Boni zu speichern.',
      bonusSpinsLabel: 'Bonus-Drehs',
      freeSpinReady: 'Kostenloser täglicher Dreh bereit',
      nextFreeSpinIn: 'Nächster kostenloser Dreh in',
      orderBonusRule: '+1 Dreh pro bezahlter Bestellung',
      soundOn: 'Ton an',
      soundOff: 'Ton aus',
      ownerResetBtn: 'Cooldown zurücksetzen',
      spinFailedError: 'Das Rad konnte nicht gestartet werden.',
      winHeading: 'Herzlichen Glückwunsch!',
      personalCodeLabel: 'Persönlicher Promocode',
      copyBtn: 'Kopieren',
      copied: 'Kopiert',
      useInShopBtn: 'MIT GEWINN ZUM SHOP',
      myRewardsTitle: 'Meine Gewinne',
      activeCountSuffix: 'aktiv',
      emptyRewards: 'Noch keine aktiven Gewinne — drehen Sie das Rad für Rabatte oder Bonus-Virts!',
      autoBonusHint: 'Wird mit 1 Klick an die nächste Bestellung angehängt',
      applyToOrderBtn: 'Einlösen',
      usedTag: 'Eingelöst',
      recentWinnersTitle: 'Letzte Gewinner',
      recentEmpty: 'Seien Sie der Erste, der das Neujahrsrad dreht!',
      sectorTypes: {
        discount: 'RABATT',
        virts: 'VIRTS',
        spin: 'BONUS',
      },
      bonusUsedBadge: 'BONUS EINGELÖST',
      bonusUsedBtn: 'Bonus bereits eingelöst',
      deleteWinnersBtn: 'Löschen',
      burnModalTitle: 'Ungenutzter Bonus verfällt!',
      burnModalDesc: 'Sie haben noch einen ungenutzten Bonus vom letzten Dreh. Bei einem neuen Dreh wird er überschrieben und verfällt. Möchten Sie wirklich drehen?',
      burnModalCancel: 'Abbrechen (behalten)',
      burnModalConfirm: 'Drehen (Bonus verfällt)',
      prizes: {
        'disc-5': { shortLabel: '-5%', title: '5% Rabatt', subtitle: 'Persönlicher Gutschein für Bestellung' },
        'bonus-100k': { shortLabel: '+100K', title: '+100.000 Credits', subtitle: '+100K Credits ab 500K Bestellwert' },
        'disc-10': { shortLabel: '-10%', title: '10% Rabatt', subtitle: 'Persönlicher Gutschein für Bestellung' },
        'extra-spin': { shortLabel: '+1 DREH', title: 'Bonus-Dreh', subtitle: 'Sofortiger zusätzlicher Dreh' },
        'bonus-250k': { shortLabel: '+250K', title: '+250.000 Credits', subtitle: '+250K Credits ab 1M Bestellwert' },
        'disc-15': { shortLabel: '-15%', title: '15% Rabatt', subtitle: 'Attraktiver Feiertags-Gutschein' },
        'bonus-500k': { shortLabel: '+500K', title: '+500.000 Credits', subtitle: '+500K Credits ab 1,5M Bestellwert' },
        'disc-20': { shortLabel: '-20%', title: '20% Rabatt', subtitle: 'Festlicher Bestellrabatt' },
        'bonus-1m': { shortLabel: '+1M', title: 'Jackpot +1.000.000', subtitle: '+1M Credits ab 2M Bestellwert' },
        'disc-25': { shortLabel: '-25%', title: 'VIP 25% Rabatt', subtitle: 'Maximaler Neujahrs-Gutschein' },
      },
    },
    support: {
      title: 'SUPPORT · TICKET-SYSTEM',
      subtitle: 'Erstellen Sie ein Ticket und kommunizieren Sie direkt mit unserem Team',
      newTicketBtn: 'NEUES TICKET',
      cancelBtn: 'Abbrechen',
      authRequiredTitle: 'Melden Sie sich an, um ein Ticket zu erstellen',
      authRequiredDesc: 'Support-Tickets stehen nur nach Anmeldung im Kundenkonto zur Verfügung, damit Antworten Ihrem Profil zugeordnet bleiben.',
      authRequiredBtn: 'ZUM KUNDENKONTO',
      buyerLabel: 'Käufer',
      filters: {
        all: 'Alle',
        open: 'Offen',
        in_progress: 'In Arbeit',
        closed: 'Geschlossen',
      },
      statusLabels: {
        open: 'Offen',
        in_progress: 'In Arbeit',
        closed: 'Geschlossen',
      },
      priorityLabels: {
        normal: 'Normal',
        urgent: 'Dringend',
      },
      form: {
        heading: 'Neues Support-Ticket',
        subjectLabel: 'Betreff',
        subjectPlaceholder: 'Kurze Beschreibung des Problems',
        categoryLabel: 'Kategorie',
        categories: ['Währung fehlt', 'Falscher Server', 'Zahlungsproblem', 'Sonstiges'],
        orderIdLabel: 'Bestellnummer',
        orderIdPlaceholder: 'z.B. #RP-1042',
        priorityLabel: 'Priorität',
        messageLabel: 'Beschreibung',
        messagePlaceholder: 'Server und Details zur Bestellung angeben...',
        submitBtn: 'TICKET SENDEN',
        validationError: 'Bitte füllen Sie Betreff und Beschreibung aus.',
      },
      emptyTickets: 'Keine Tickets in diesem Filter.',
      selectPrompt: 'Wählen Sie ein Ticket oder erstellen Sie ein neues.',
      replyPlaceholder: 'Antwort schreiben...',
      staffReplyPlaceholder: 'Als RobPay Support antworten...',
      sendBtn: 'Senden',
      closeTicketBtn: 'Ticket schließen',
      reopenTicketBtn: 'Wieder öffnen',
      markPaidBtn: 'Bestellung bezahlt',
      markPaidDone: 'Zahlung bestätigt',
      soundOn: 'Ticket-Ton: An',
      soundOff: 'Ticket-Ton: Aus',
      deleteTicketBtn: 'Ticket löschen',
      deleteConfirmLabel: 'Löschen?',
      deleteConfirmYes: 'Ja',
      deleteConfirmNo: 'Nein',
      youLabel: 'Sie',
      supportLabel: 'RobPay Support',
      autoReply: 'Ihr Ticket wurde bei RobPay registriert. Ein Mitarbeiter antwortet in Kürze.',
      staff: {
        loginBtn: 'Mitarbeiter-Login',
        logoutBtn: 'Abmelden',
        activePrefix: 'Angemeldet als',
        roles: {
          owner: 'Inhaber',
          admin: 'Administrator',
          staff: 'Mitarbeiter',
          user: 'Benutzer (ohne Rolle)',
        },
        setupTitle: 'Hauptkonto einrichten',
        setupDesc: 'Erstellen Sie einmalig Ihr Inhaberkonto, um Mitarbeiter und Admins anzulegen.',
        setupBtn: 'INHABERKONTO ERSTELLEN',
        panelTitle: 'RobPay Mitarbeiter-Login',
        nicknameLabel: 'Nickname (sichtbar in Tickets)',
        loginLabel: 'Login',
        passwordLabel: 'Passwort',
        submitBtn: 'ANMELDEN',
        teamTitle: 'Rollenverwaltung',
        teamToggleShow: 'Rollen verwalten',
        teamToggleHide: 'Ausblenden',
        addMemberTitle: 'Konto erstellen',
        roleLabel: 'Rolle',
        createAccountBtn: 'KONTO ERSTELLEN',
        deleteBtn: 'Löschen',
        errorInvalid: 'Ungültiger Login oder falsches Passwort.',
        replyHint: 'Status:',
        assignTitle: 'Rolle per Login zuweisen',
        assignHintOwner: 'Als Inhaber können Sie die Rollen Inhaber, Administrator und Mitarbeiter vergeben.',
        assignHintAdmin: 'Als Administrator können Sie die Rolle Mitarbeiter vergeben oder entfernen.',
        assignLoginPlaceholder: 'Benutzer-Login eingeben',
        assignBtn: 'ZUWEISEN',
        assignSuccess: 'Rolle aktualisiert.',
        usersListTitle: 'Registrierte Benutzer',
        usersEmpty: 'Noch keine Benutzer registriert.',
        searchPlaceholder: 'Nach Login oder Nickname suchen...',
        protectedOwnerLabel: 'Hauptinhaber',
        selfLabel: 'Sie',
        removeRoleBtn: 'Rolle entfernen',
        promos: {
          sectionTitle: 'Promocode-Verwaltung',
          sectionDesc: 'Erstellen, bearbeiten oder pausieren Sie Promocodes für den Bestellvorgang.',
          createTitle: 'Neuer Promocode',
          codeLabel: 'Promocode',
          codePlaceholder: 'z.B. VIP20',
          discountLabel: 'Rabatt (%)',
          maxUsesLabel: 'Nutzungslimit',
          maxUsesPlaceholder: 'Unbegrenzt',
          createBtn: 'ERSTELLEN',
          saveBtn: 'Speichern',
          cancelBtn: 'Abbrechen',
          editBtn: 'Bearbeiten',
          deleteBtn: 'Löschen',
          activeLabel: 'Aktiv',
          pausedLabel: 'Pausiert',
          unlimitedLabel: '∞',
          usesLabel: 'Genutzt',
          emptyList: 'Noch keine Promocodes.',
          createdSuccess: 'Promocode erstellt.',
          updatedSuccess: 'Promocode aktualisiert.',
        },
      },
    },
    reviews: {
      title: 'KUNDENBEWERTUNGEN',
      subtitle: 'Nur nach bezahlter Bestellung können Bewertungen abgegeben werden',
      avgRating: 'Durchschnitt',
      totalReviews: 'Bewertungen',
      emptyList: 'Noch keine Bewertungen vorhanden.',
      lockedTitle: 'Bewertungen sind erst nach Bezahlung möglich',
      lockedDesc: 'Erstellen und bezahlen Sie eine Bestellung unter Einkäufe.',
      lockedAllReviewed: 'Alle bezahlten Bestellungen wurden bereits bewertet.',
      goToPurchasesBtn: 'ZU DEN EINKÄUFEN',
      formTitle: 'Bewertung für bezahlte Bestellung schreiben',
      selectOrderLabel: 'Bezahlte Bestellung',
      ratingLabel: 'Bewertung',
      textLabel: 'Kommentar',
      textPlaceholder: 'Wie lief Ihr Einkauf?',
      submitBtn: 'VERÖFFENTLICHEN',
      ownerFormTitle: 'Bewertung erstellen (Eigentümer)',
      ownerAuthorLabel: 'Käufer-Nickname',
      ownerAuthorPlaceholder: 'z. B. Korsar_RR',
      ownerServerLabel: 'Server (optional)',
      ownerServerPlaceholder: '#eu - 01234',
      ownerAmountLabel: 'Menge',
      ownerAmountPlaceholder: 'z. B. 2M Virts',
      ownerOrderIdLabel: 'Bestellnummer (optional)',
      ownerOrderIdPlaceholder: 'Auto (#RP-...)',
      ownerSubmitBtn: 'BEWERTUNG ERSTELLEN',
      replyBtn: 'Auf Bewertung antworten',
      editReplyBtn: 'Antwort bearbeiten',
      replyPlaceholder: 'Offizielle Antwort verfassen...',
      replySendBtn: 'Senden',
      replyCancelBtn: 'Abbrechen',
      replyBadgeOwner: 'Antwort des Eigentümers',
      replyBadgeAdmin: 'Antwort des Administrators',
      errorEmptyText: 'Bitte geben Sie einen Bewertungstext ein.',
      errorCustomValidation: 'Geben Sie einen Nicknamen (mind. 2 Zeichen) und Text ein.',
      errorCustomCreateFailed: 'Bewertung konnte nicht erstellt werden',
      errorReplyEmpty: 'Bitte geben Sie eine Antwort ein.',
      errorReplyFailed: 'Antwort konnte nicht gesendet werden',
      deleteReviewTitle: 'Bewertung löschen',
      defaultCustomAmount: '2M Credits',
      virtsSuffix: 'Credits',
    },
    about: {
      title: 'ÜBER UNS',
      subtitle: 'Warum Spieler RobPay (rob-pay.store) wählen',
      introTitle: 'Von Spielern für Spieler',
      introBody:
        'RobPay ist ein spezialisierter Shop für virtuelle Währung in Rob Run mit klaren Preisen, schneller Lieferung und direktem Ticket-Support.',
      pillars: [
        { title: 'Schnelle Lieferung', desc: 'Direkte Bearbeitung nach Zahlungsbestätigung.' },
        { title: 'Faire Preise', desc: 'Endpreis ohne versteckte Gebühren.' },
        { title: 'Ticket-Support', desc: 'Übersichtlicher Statusverlauf für jedes Anliegen.' },
      ],
      faqTitle: 'HÄUFIGE FRAGEN',
      faqs: [
        {
          q: 'Wie schnell erfolgt die Lieferung?',
          a: 'In der Regel innerhalb von 2 bis 10 Minuten nach Zahlungseingang.',
        },
        {
          q: 'Was tun, wenn ich den falschen Server gewählt habe?',
          a: 'Öffnen Sie sofort ein Support-Ticket mit Ihrer Bestellnummer (#RP-...) und dem richtigen Server.',
        },
        {
          q: 'Wo sehe ich den Status meiner Anfrage?',
          a: 'Alle Ihre Tickets, Antworten und Statusmeldungen (Offen, In Arbeit, Geschlossen) finden Sie auf der Support-Seite.',
        },
      ],
      ctaBuy: 'ZUM SHOP',
      ctaSupport: 'SUPPORT KONTAKTIEREN',
      supportContactsLabel: 'Support & Kontakt:',
      legalSectionTitle: 'Rechtliche Dokumentation',
      legalDocs: {
        openBtn: 'Öffnen →',
        termsBtn: 'Nutzungsbedingungen',
        privacyBtn: 'Datenschutzbestimmungen',
        cookiesBtn: 'Cookie-Richtlinie',
        legalBtn: 'Impressum',
        closeBtn: 'Schließen',
        termsTitle: 'Nutzungsbedingungen',
        termsText: '1. Allgemeine Bestimmungen\nDiese Bedingungen regeln die Bereitstellung von Diensten durch RobPay für den Verkauf virtueller Währung.\n\n2. Bestellungen und Zahlungen\nBenutzer wählen Server, Betrag und Zahlungsmethode.\n\n3. Sicherheit und Haftung\nWir garantieren den Schutz personenbezogener Daten.',
        privacyTitle: 'Datenschutzbestimmungen',
        privacyText: 'Diese Richtlinie beschreibt, wie Daten bei der Nutzung von RobPay erhoben und geschützt werden.\n\nKontakt: araeze67@gmail.com.',
        cookiesTitle: 'Cookie-Richtlinie',
        cookiesText: 'RobPay verwendet Cookies und ähnliche Technologien zur Authentifizierung und Sitzungsverwaltung.',
        legalTitle: 'Impressum',
        legalText: 'Angaben gemäß rechtlichen Bestimmungen. Bei Fragen wenden Sie sich an araeze67@gmail.com.',
      },
    },
    account: {
      title: 'KUNDENKONTO',
      subtitle: 'Ihre Bestellhistorie, gespeicherter Rob Run-Server, Tickets und Profileinstellungen',
      auth: {
        loginTab: 'Anmelden',
        registerTab: 'Registrieren',
        loginTitle: 'Anmeldung im Kundenkonto',
        registerTitle: 'Kundenkonto erstellen',
        nicknameLabel: 'Ihr Nickname',
        nicknamePlaceholder: 'z.B. Korsar_RR',
        loginLabel: 'Login',
        loginPlaceholder: 'Buchstaben & Ziffern, min. 3 Zeichen',
        emailLabel: 'E-Mail-Adresse',
        emailPlaceholder: 'du@beispiel.de',
        sendCodeBtn: 'Code senden',
        resendCodeBtn: 'Erneut senden',
        codeSentHint: '6-stelliger Bestätigungscode wurde gesendet (10 Min. gültig)',
        spamFolderHint: 'Falls der Code nicht ankommt, prüfen Sie bitte Ihren Spam-Ordner.',
        verifyCodeLabel: 'Bestätigungscode (6 Ziffern)',
        verifyCodePlaceholder: '000000',
        serverLabel: 'Standard-Server Rob Run (optional)',
        serverHint: '5 Ziffern, ab 0',
        passwordLabel: 'Passwort',
        forgotLink: 'Passwort vergessen?',
        forgotTitle: 'Passwort zurücksetzen',
        forgotIdentifierLabel: 'E-Mail oder Login',
        forgotIdentifierPlaceholder: 'Registrierte E-Mail oder Login eingeben',
        forgotSendBtn: '6-STELLIGEN CODE SENDEN',
        forgotAlreadyHaveCode: 'Ich habe bereits einen Code',
        forgotNewPasswordLabel: 'Neues Passwort',
        forgotConfirmPasswordLabel: 'Neues Passwort bestätigen',
        forgotPasswordMismatch: 'Passwörter stimmen nicht überein.',
        forgotSubmitBtn: 'PASSWORT AKTUALISIEREN',
        forgotSuccess: 'Passwort aktualisiert. Sie können sich jetzt anmelden.',
        backToLoginBtn: 'Zurück zur Anmeldung',
        loginSubmitBtn: 'ANMELDEN',
        registerSubmitBtn: 'KONTO ERSTELLEN',
        errorInvalid: 'Ungültiger Login oder falsches Passwort.',
        errorEmailRequired: 'Geben Sie eine gültige E-Mail ein und bestätigen Sie den 6-stelligen Code.',
        errorSendCode: 'Code konnte nicht gesendet werden',
        errorSendCodeNetwork: 'Netzwerkfehler beim Senden des Codes',
        errorRegisterFailed: 'Registrierung fehlgeschlagen',
        errorResetPassword: 'Passwort konnte nicht aktualisiert werden',
        errorResetPasswordNetwork: 'Netzwerkfehler beim Zurücksetzen des Passworts',
        benefitsTitle: 'VORTEILE DES KUNDENKONTOS',
        benefits: [
          {
            title: 'Alle Bestellungen im Blick',
            desc: 'Ihre Käufe bleiben geräteübergreifend in Ihrem Konto gespeichert.',
          },
          {
            title: 'Server automatisch ausfüllen',
            desc: 'Speichern Sie Ihren #eu - 0XXXX Server für schnellere Bestellungen.',
          },
          {
            title: 'Persönliche Tickets & Bewertungen',
            desc: 'Ihr Nickname wird im Support-Chat und bei Bewertungen angezeigt.',
          },
        ],
      },
      profile: {
        memberSince: 'Mitglied seit',
        savedServer: 'Standard-Server',
        noServer: 'Nicht festgelegt',
        logoutBtn: 'Abmelden',
        buyMoreBtn: 'JETZT KAUFEN',
        openSupportBtn: 'SUPPORT',
        stats: {
          orders: 'Bestellungen',
          virtsBought: 'Gekaufte Credits',
          totalSpent: 'Gesamtbetrag',
          activeTickets: 'Aktive Tickets',
        },
        tabs: {
          orders: 'Meine Bestellungen',
          tickets: 'Meine Tickets',
          settings: 'Profileinstellungen',
          roles: 'Rollenverwaltung',
        },
        ordersEmpty: 'Noch keine Bestellungen vorhanden.',
        ticketsEmpty: 'Noch keine Support-Tickets vorhanden.',
        settingsTitle: 'Profildaten',
        saveProfileBtn: 'ÄNDERUNGEN SPEICHERN',
        savedSuccess: 'Profil aktualisiert.',
        passwordSectionTitle: 'Passwort ändern',
        currentPasswordLabel: 'Aktuelles Passwort',
        newPasswordLabel: 'Neues Passwort',
        changePasswordBtn: 'PASSWORT AKTUALISIEREN',
        passwordChangedSuccess: 'Passwort geändert.',
      },
    },
    authNotice: {
      signedInPrefix: 'Angemeldet beim Konto',
      signedOutPrefix: 'Abgemeldet vom Konto',
    },
    notifications: {
      ticketOpenedPrefix: 'Ticket',
      ticketOpenedSuffix: 'wurde eröffnet!',
      urgentTag: 'Dringend',
      newOrderPrefix: 'Neue Bestellung',
      newMessagePrefix: 'Neue Nachricht im Ticket',
    },
    footer: {
      prefix: 'Noch Fragen? Komm auf unseren Discord-Server ',
      middle: ' oder ',
      supportLink: 'erstelle ein Support-Ticket',
      suffix: '!',
    },
    wallet: {
      applePayTitle: 'Apple Pay Zahlung',
      googlePayTitle: 'Google Pay Zahlung',
      backToOrders: 'Zu den Bestellungen',
      loadingSession: 'Zahlungssitzung wird geladen...',
      prepareError: 'Apple Pay / Google Pay Rechnung konnte nicht vorbereitet werden.',
    },
  },
  UA: {
    nav: {
      home: 'Головна',
      purchases: 'Покупки',
      wheel: 'Колесо Фортуни',
      support: 'Підтримка',
      reviews: 'Відгуки',
      about: 'Трохи про нас',
      account: 'Особистий кабінет',
    },
    headerAccountBtn: 'Кабінет',
    navGroupLabel: 'НАВІГАЦІЯ',
    openMenu: 'Відкрити меню',
    closeMenu: 'Закрити меню',
    sidebarDisclaimer: 'RobPay не пов’язаний із компанією Kefir. Усі права на ігрові матеріали належать їхнім правовласникам.',
    home: {
      kicker: 'RobPay — Магазин із продажу віртів у Rob Run',
      headline: 'НАЙКРАЩИЙ МАГАЗИН З ПРОДАЖУ ВІРТІВ',
      description:
        'Миттєва видача ігрової валюти для Rob Run за вигідним курсом. Безпечні угоди, зручні способи оплати та швидка підтримка.',
      buyCta: 'КУПИТИ',
      wheelCta: 'КОЛЕСО ФОРТУНИ',
      supportCta: 'СТВОРИТИ ТІКЕТ',
      stepsTitle: 'ЯК ЦЕ ПРАЦЮЄ',
      steps: [
        {
          title: '01. Оберіть суму',
          desc: 'Вкажіть потрібний обсяг віртів та назву вашого сервера (#eu - 0....) у Rob Run.',
        },
        {
          title: '02. Оплатіть замовлення',
          desc: 'Оберіть зручний спосіб оплати та підтвердьте платіж у розділі покупок.',
        },
        {
          title: '03. Отримайте валюту',
          desc: 'Вірти будуть передані вам якомога швидше.',
        },
      ],
      whyBuyTitle: 'ЧОМУ КУПУЮТЬ ВІРТИ У НАС?',
      whyBuySubtitle:
        'RobPay — спеціалізований сервіс для гравців Rob Run: заощаджуємо ваш час, пропонуємо найкращі ціни та гарантуємо 100% безпеку.',
      whyBuyCta: 'ОФОРМИТИ ЗАМОВЛЕННЯ',
      whyBuyReasons: [
        {
          id: 'safety',
          title: '100% безпека та захист від бану',
          desc: 'Передаємо валюту виключно легальними внутрішньоігровими механіками без дюпів, читів і підозрілих транзакцій. Ваш акаунт повністю захищений.',
          tag: 'Безпека',
        },
        {
          id: 'time',
          title: 'Економія сотень годин фарму',
          desc: 'Забудьте про рутинний грінд і фарм ресурсів. Отримайте капітал одразу, купуйте топове спорядження, авто та нерухомість із задоволенням.',
          tag: 'Економія часу',
        },
        {
          id: 'rate',
          title: 'Чесний курс без прихованих комісій',
          desc: 'Вигідний курс від 0.51 ₴ за 1K віртів (від 256.5 ₴ за 500K). Фіксована прозора сума, знижки за промокодами та чесні умови оплати.',
          tag: 'Вигода',
        },
        {
          id: 'instant',
          title: 'Миттєва видача та онлайн-тікет',
          desc: 'Одразу після оплати відкривається персональний чат з оператором видачі. Жодних довгих очікувань — вірти доставляються у найкоротші терміни.',
          tag: 'Швидкість',
        },
        {
          id: 'support',
          title: 'Цілодобова підтримка 24/7',
          desc: 'Живі оператори та адміністратори на зв’язку у будь-який час доби. Допоможемо з будь-яким питанням щодо сервера, замовлення чи оплати за лічені хвилини.',
          tag: 'Підтримка 24/7',
        },
        {
          id: 'profile',
          title: 'Особистий кабінет та історія замовлень',
          desc: 'Усі чеки, квитанції, статуси платежів та персональні знижки назавжди зберігаються у вашому профілі зі зручним входом в один клік.',
          tag: 'Зручність',
        },
      ],
    },
    purchases: {
      title: 'ПОКУПКИ ТА ОФОРМЛЕННЯ',
      subtitle: 'Оберіть пакет або введіть точну кількість віртів і назву сервера Rob Run',
      catalogTabs: {
        virts: 'Вірти',
        starterPacks: 'Стартер-паки',
      },
      starterPacks: {
        tierTabs: ['Тір 1', 'Тір 2', 'Тір 3'],
        tierTitlePrefix: 'Стартер-пак',
        soonBadge: 'Скоро додамо',
        bundleBadge: 'Повний комплект',
        includesLabel: 'У комплекті набору:',
        pairOfKeys: 'Пара ключів',
        plotDocs: ['Документ на ділянку 1 Рівня', 'Документ на ділянку 2 Рівня', 'Документ на ділянку 3 Рівня'],
        tier1Desc: 'Чудовий вибір для впевненого старту в Rob Run: усе необхідне, щоб одразу вийти на карту, зайняти ділянку й почати накопичувати капітал.',
        tier2Desc: 'Оптимальний комплект для швидкого розвитку: солідний запас віртів, швидкий транспорт і розширені можливості для фарму.',
        tier3Desc: 'Топовий набір для повного домінування: максимальний бюджет, статусний позашляховик та найкращі умови з першої хвилини гри.',
        buyBtn: 'КУПИТИ',
        prices: ['432 ₴', '1 539 ₴', '6 048 ₴'],
      },
      selectPackage: 'Популярні пакети',
      customAmount: 'Своя кількість (тис. віртів)',
      serverLabel: 'Назва сервера',
      serverPlaceholder: '01234',
      serverHint: '5 цифр, починається з 0',
      paymentLabel: 'Спосіб оплати',
      totalLabel: 'Разом до сплати',
      buyButton: 'ОФОРМИТИ ЗАМОВЛЕННЯ',
      payOrderBtn: 'ОПЛАТИТИ ЗАМОВЛЕННЯ',
      checkPaymentBtn: 'Перевірити',
      checkPaymentTitle: 'Перевірити статус оплати',
      leaveReviewBtn: 'Залишити відгук',
      reviewedTag: 'Відгук залишено',
      historyTitle: 'ІСТОРІЯ ПОКУПОК',
      emptyHistory: 'У вас поки що немає оформлених замовлень. Оберіть пакет вище, щоб зробити першу покупку.',
      statusCompleted: 'Оплачено та виконано',
      statusProcessing: 'Очікує оплати',
      statusExpired: 'Неактуальний',
      expiresInPrefix: 'Залишилось',
      deleteOrderBtn: 'Видалити',
      copied: 'Скопійовано',
      copyId: 'Копіювати номер',
      askSupport: 'Питання щодо замовлення',
      virtsUnit: 'віртів',
      minAmountHint: 'від 500K',
      errorMinAmount: 'Мінімальна покупка — від 500K віртів',
      errorServer: 'Введіть 5 цифр сервера починаючи з 0 (наприклад: #eu - 01234)',
      authRequiredTitle: 'Щоб купити вірти, увійдіть в особистий кабінет',
      authRequiredDesc:
        'Оформлення та оплата замовлень доступні лише після входу або реєстрації в особистому кабінеті — так ваші покупки та чеки надійно збережуться в акаунті.',
      authRequiredBtn: 'УВІЙТИ В ОСОБИСТИЙ КАБІНЕТ',
      orderChatTitle: 'Чат із підтримкою щодо замовлення',
      openChatBtn: 'Перейти в чат замовлення',
      chatHistoryBtn: 'Історія чату',
      openInSupportBtn: 'Відкрити в тікетах',
      closeChatBtn: 'Згорнути',
      chatPlaceholder: 'Напишіть уточнення або запитання співробітнику підтримки...',
      sendChatBtn: 'Надіслати',
      checkoutModal: {
        title: 'Оформлення та оплата замовлення',
        tabs: {
          cards: 'Картки',
          crypto: 'Крипта',
          skins: 'Скіни',
        },
        methodsFor: 'Способи оплати для',
        popularTag: 'Популярний',
        amountTitle: 'Сума до сплати',
        minPrefix: 'Мін.',
        promoTitle: 'Є промокод?',
        promoPlaceholder: 'Введіть промокод',
        promoApply: 'Застосувати',
        promoRemove: 'Скинути',
        promoApplied: 'Промокод застосовано',
        promoInvalid: 'Промокод не знайдено (спробуйте ROBPAY10)',
        termsLabel: 'Мені виповнилося 18 років, я приймаю умови та політику повернення.',
        termsError: 'Підтвердьте згоду з умовами перед оплатою.',
        youReceive: 'Ви отримаєте',
        payBtnPrefix: 'Сплатити',
        processingBtn: 'Створення рахунку...',
        footerNote: 'Безпечна оплата через {gateway} · Миттєве створення чату видачі',
        gateways: {
          cactuspay: 'CactusPay',
          paypal: 'PayPal',
        },
        uahPaypalHint: 'Оплата у гривнях через PayPal здійснюється у USD за курсом вашого банку.',
        orderCreatedFallback: 'Замовлення створено та збережено в історії',
        goToHistoryBtn: 'Перейти до замовлень',
        invoiceReadyTitle: 'Рахунок {gateway} створено',
        invoiceReadyDesc: 'Відкрийте сторінку оплати {gateway}, завершіть переказ та натисніть «Перевірити оплату».',
        openPayPageBtn: 'Перейти до оплати {gateway}',
        checkPayStatusBtn: 'Перевірити оплату',
        checkingPayBtn: 'Перевірка...',
        paymentStillWaiting: 'Оплата ще не надійшла. Завершіть платіж на сторінці {gateway} та натисніть «Перевірити оплату».',
        paymentWindowHint: 'На оплату замовлення дається 10 хвилин — якщо оплата не надійде, статус зміниться на «Неактуальний».',
        wheelRewardsTitle: 'Ваші призи Колеса Фортуни',
        wheelUseDiscount: 'Застосувати',
        wheelBonusLabel: 'Бонус віртів',
        wheelBonusApplied: 'Активовано',
        wheelBonusRemove: 'Прибрати',
        closeModalAria: 'Закрити вікно оплати',
      },
    },
    wheel: {
      kicker: 'Новорічний івент · RobPay Winter',
      title: 'КОЛЕСО ФОРТУНИ',
      subtitle:
        'Крутіть святкове колесо раз на 24 години або отримуйте додатковий спін за кожне оплачене замовлення. Вигравайте знижки до 25% та бонусні вірти до +1 000 000.',
      spinBtn: 'КРУТИТИ КОЛЕСО',
      spinningBtn: 'КРУТИМО...',
      cooldownPrefix: 'ДОСТУПНО ЧЕРЕЗ',
      authRequiredBtn: 'УВІЙТИ ТА КРУТИТИ',
      authHint: 'Потрібен вхід в акаунт',
      authRequiredDesc: 'Увійдіть в особистий кабінет, щоб зберігати виграні промокоди та бонуси віртів.',
      bonusSpinsLabel: 'Бонусні обертання',
      freeSpinReady: 'Безкоштовне щоденне обертання доступне',
      nextFreeSpinIn: 'Наступне безкоштовне обертання через',
      orderBonusRule: '+1 спін за кожне оплачене замовлення',
      soundOn: 'Звук увімк.',
      soundOff: 'Звук вимк.',
      ownerResetBtn: 'Скинути кулдаун',
      spinFailedError: 'Не вдалося запустити колесо. Спробуйте трохи пізніше.',
      winHeading: 'Вітаємо з виграшем!',
      personalCodeLabel: 'Персональний промокод',
      copyBtn: 'Скопіювати',
      copied: 'Скопійовано',
      useInShopBtn: 'ПЕРЕЙТИ ДО ПОКУПКИ З ПРИЗОМ',
      myRewardsTitle: 'Мої нагороди',
      activeCountSuffix: 'активно',
      emptyRewards: 'Поки що немає активних нагород — зробіть перший оберт, щоб отримати знижку або бонус віртів!',
      autoBonusHint: 'Додається до наступного замовлення в 1 клік',
      applyToOrderBtn: 'Використати',
      usedTag: 'Використано',
      recentWinnersTitle: 'Останні виграші',
      recentEmpty: 'Будьте першим, хто покрутить новорічне колесо!',
      sectorTypes: {
        discount: 'ЗНИЖКА',
        virts: 'ВІРТИ',
        spin: 'БОНУС',
      },
      bonusUsedBadge: 'БОНУС ВИКОРИСТАНО',
      bonusUsedBtn: 'Бонус уже використано',
      deleteWinnersBtn: 'Видалити',
      burnModalTitle: 'Невикористаний бонус згорить!',
      burnModalDesc: 'У вас є невикористаний бонус із минулого оберту. Під час нового обертання колеса він згорить і зникне. Ви впевнені, що хочете крутити?',
      burnModalCancel: 'Скасувати (зберегти)',
      burnModalConfirm: 'Крутити (бонус згорить)',
      prizes: {
        'disc-5': { shortLabel: '-5%', title: 'Знижка 5%', subtitle: 'Персональний купон на замовлення' },
        'bonus-100k': { shortLabel: '+100K', title: '+100 000 віртів', subtitle: '+100к віртів до замовлення від 500к' },
        'disc-10': { shortLabel: '-10%', title: 'Знижка 10%', subtitle: 'Персональний купон на замовлення' },
        'extra-spin': { shortLabel: '+1 СПІН', title: 'Бонусний оберт', subtitle: 'Миттєвий додатковий спін' },
        'bonus-250k': { shortLabel: '+250K', title: '+250 000 віртів', subtitle: '+250к віртів до замовлення від 1кк' },
        'disc-15': { shortLabel: '-15%', title: 'Знижка 15%', subtitle: 'Вигідний новорічний купон' },
        'bonus-500k': { shortLabel: '+500K', title: '+500 000 віртів', subtitle: '+500к віртів до замовлення від 1.5кк' },
        'disc-20': { shortLabel: '-20%', title: 'Знижка 20%', subtitle: 'Святкова знижка на замовлення' },
        'bonus-1m': { shortLabel: '+1M', title: 'Джекпот +1 000 000', subtitle: '+1млн віртів до замовлення від 2кк' },
        'disc-25': { shortLabel: '-25%', title: 'VIP Знижка 25%', subtitle: 'Максимальний новорічний купон' },
      },
    },
    support: {
      title: 'ПІДТРИМКА · СИСТЕМА ТІКЕТІВ',
      subtitle: 'Створіть звернення, прив’яжіть номер замовлення та спілкуйтеся з підтримкою напряму',
      newTicketBtn: 'СТВОРИТИ ТІКЕТ',
      cancelBtn: 'Скасувати',
      authRequiredTitle: 'Щоб створити звернення, увійдіть в особистий кабінет',
      authRequiredDesc: 'Звернення в підтримку доступні лише після входу або реєстрації в особистому кабінеті — так усі відповіді та історія замовлень будуть прив’язані до вашого акаунта.',
      authRequiredBtn: 'УВІЙТИ В ОСОБИСТИЙ КАБІНЕТ',
      buyerLabel: 'Покупець',
      filters: {
        all: 'Усі',
        open: 'Відкриті',
        in_progress: 'У роботі',
        closed: 'Закриті',
      },
      statusLabels: {
        open: 'Відкрито',
        in_progress: 'У роботі',
        closed: 'Закрито',
      },
      priorityLabels: {
        normal: 'Звичайний',
        urgent: 'Терміновий',
      },
      form: {
        heading: 'Нове звернення до підтримки',
        subjectLabel: 'Тема звернення',
        subjectPlaceholder: 'Коротко опишіть запитання',
        categoryLabel: 'Категорія',
        categories: ['Не надійшли вірти', 'Помилка в сервері', 'Проблема з оплатою', 'Інше'],
        orderIdLabel: 'Номер замовлення (якщо є)',
        orderIdPlaceholder: 'Наприклад: #RP-1042',
        priorityLabel: 'Пріоритет',
        messageLabel: 'Детальний опис',
        messagePlaceholder: 'Опишіть ситуацію: сервер, час оплати, спосіб та деталі...',
        submitBtn: 'НАДІСЛАТИ ТІКЕТ',
        validationError: 'Заповніть тему та опис звернення.',
      },
      emptyTickets: 'Тікетів у цій категорії поки що немає.',
      selectPrompt: 'Оберіть тікет зліва або створіть нове звернення.',
      replyPlaceholder: 'Напишіть відповідь у тікет...',
      staffReplyPlaceholder: 'Відповісти користувачу від імені підтримки...',
      sendBtn: 'Надіслати',
      closeTicketBtn: 'Закрити тікет',
      reopenTicketBtn: 'Відкрити знову',
      markPaidBtn: 'Замовлення оплачено',
      markPaidDone: 'Оплату підтверджено',
      soundOn: 'Звук тікетів: увімк.',
      soundOff: 'Звук тікетів: вимк.',
      deleteTicketBtn: 'Видалити тікет',
      deleteConfirmLabel: 'Видалити?',
      deleteConfirmYes: 'Так',
      deleteConfirmNo: 'Ні',
      youLabel: 'Ви',
      supportLabel: 'Підтримка RobPay',
      autoReply: 'Тікет зареєстровано в системі RobPay. Оператор уже отримав сповіщення та відповість вам у цьому чаті.',
      staff: {
        loginBtn: 'Вхід для персоналу',
        logoutBtn: 'Вийти',
        activePrefix: 'Ви увійшли як',
        roles: {
          owner: 'Власник',
          admin: 'Адміністратор',
          staff: 'Персонал',
          user: 'Користувач (без ролі)',
        },
        setupTitle: 'Створення вашого головного акаунта підтримки',
        setupDesc: 'Налаштуйте свій акаунт власника один раз. Через нього ви зможете створювати акаунти для персоналу та адмінів.',
        setupBtn: 'СТВОРИТИ АКАУНТ ВЛАСНИКА',
        panelTitle: 'Авторизація персоналу RobPay',
        nicknameLabel: 'Нікнейм (відображається в тікетах)',
        loginLabel: 'Логін',
        passwordLabel: 'Пароль',
        submitBtn: 'УВІЙТИ',
        teamTitle: 'Керування ролями',
        teamToggleShow: 'Керування ролями',
        teamToggleHide: 'Приховати панель',
        addMemberTitle: 'Створити акаунт співробітника',
        roleLabel: 'Роль',
        createAccountBtn: 'СТВОРИТИ АКАУНТ',
        deleteBtn: 'Видалити',
        errorInvalid: 'Неправильний логін або пароль.',
        replyHint: 'Статус:',
        assignTitle: 'Видати або змінити роль за логіном',
        assignHintOwner: 'Як власник, ви можете видавати ролі власника, адміністратора та персоналу або знімати їх.',
        assignHintAdmin: 'Як адміністратор, ви можете видавати та знімати роль персоналу для звичайних користувачів.',
        assignLoginPlaceholder: 'Введіть логін користувача',
        assignBtn: 'ЗАСТОСУВАТИ РОЛЬ',
        assignSuccess: 'Роль користувача оновлено.',
        usersListTitle: 'Зареєстровані користувачі',
        usersEmpty: 'Користувачів поки що немає.',
        searchPlaceholder: 'Пошук за логіном або ніком...',
        protectedOwnerLabel: 'Головний власник',
        selfLabel: 'Ви',
        removeRoleBtn: 'Зняти роль',
        promos: {
          sectionTitle: 'Керування промокодами',
          sectionDesc: 'Створюйте, редагуйте, обмежуйте за кількістю активацій або вимикайте промокоди для замовлень.',
          createTitle: 'Новий промокод',
          codeLabel: 'Код промокоду',
          codePlaceholder: 'Наприклад: VIP20',
          discountLabel: 'Знижка (%)',
          maxUsesLabel: 'Ліміт активацій',
          maxUsesPlaceholder: 'Без ліміту',
          createBtn: 'СТВОРИТИ ПРОМОКОД',
          saveBtn: 'Зберегти',
          cancelBtn: 'Скасувати',
          editBtn: 'Редагувати',
          deleteBtn: 'Видалити',
          activeLabel: 'Активний',
          pausedLabel: 'Вимкнено',
          unlimitedLabel: '∞',
          usesLabel: 'Використано',
          emptyList: 'Промокодів поки що немає.',
          createdSuccess: 'Промокод створено.',
          updatedSuccess: 'Промокод оновлено.',
        },
      },
    },
    reviews: {
      title: 'ВІДГУКИ ПОКУПЦІВ',
      subtitle: 'Реальні відгуки гравців Rob Run — залишити відгук можна лише після оплати замовлення',
      avgRating: 'Середня оцінка',
      totalReviews: 'Усього відгуків',
      emptyList: 'Відгуків поки що немає. Після оплати першого замовлення ви зможете залишити свій відгук тут.',
      lockedTitle: 'Залишити відгук можна лише після оплати замовлення',
      lockedDesc: 'Оформіть та оплатіть замовлення у розділі «Покупки», після чого тут відкриється форма відгуку.',
      lockedAllReviewed: 'Ви вже залишили відгуки за всіма вашими оплаченими замовленнями.',
      goToPurchasesBtn: 'ПЕРЕЙТИ ДО ПОКУПОК',
      formTitle: 'Залишити відгук за оплаченим замовленням',
      selectOrderLabel: 'Оплачене замовлення',
      ratingLabel: 'Оцінка',
      textLabel: 'Ваш відгук',
      textPlaceholder: 'Розкажіть, як пройшла покупка та видача віртів...',
      submitBtn: 'ОПУБЛІКУВАТИ ВІДГУК',
      ownerFormTitle: 'Додати відгук (Власник)',
      ownerAuthorLabel: 'Нікнейм покупця',
      ownerAuthorPlaceholder: 'Наприклад: Korsar_RR',
      ownerServerLabel: 'Сервер (необов’язково)',
      ownerServerPlaceholder: '#eu - 01234',
      ownerAmountLabel: 'Сума віртів',
      ownerAmountPlaceholder: 'Наприклад: 2M віртів',
      ownerOrderIdLabel: 'Номер замовлення (необов’язково)',
      ownerOrderIdPlaceholder: 'Авто (#RP-...)',
      ownerSubmitBtn: 'СТВОРИТИ ВІДГУК',
      replyBtn: 'Відповісти на відгук',
      editReplyBtn: 'Змінити відповідь',
      replyPlaceholder: 'Напишіть офіційну відповідь покупцю...',
      replySendBtn: 'Надіслати',
      replyCancelBtn: 'Скасувати',
      replyBadgeOwner: 'Відповідь власника',
      replyBadgeAdmin: 'Відповідь адміністратора',
      errorEmptyText: 'Напишіть текст відгуку.',
      errorCustomValidation: 'Вкажіть нікнейм (від 2 символів) та текст відгуку.',
      errorCustomCreateFailed: 'Не вдалося створити відгук',
      errorReplyEmpty: 'Введіть текст відповіді.',
      errorReplyFailed: 'Не вдалося надіслати відповідь',
      deleteReviewTitle: 'Видалити відгук',
      defaultCustomAmount: '2M віртів',
      virtsSuffix: 'віртів',
    },
    about: {
      title: 'ТРОХИ ПРО НАС',
      subtitle: 'Чому гравці Rob Run обирають RobPay (rob-pay.store)',
      introTitle: 'Сервіс, створений гравцями для гравців',
      introBody:
        'RobPay — спеціалізований майданчик із продажу ігрової валюти для Rob Run. Ми робимо ставку на прозорий курс, зрозуміле оформлення замовлення за пару кліків і власну систему тікетів, де жодне запитання не залишається без відповіді.',
      pillars: [
        {
          title: 'Швидка видача',
          desc: 'Заявки обробляються у пріоритетному порядку одразу після підтвердження оплати.',
        },
        {
          title: 'Чесний курс',
          desc: 'Підсумкова вартість видна одразу до оформлення — без прихованих комісій.',
        },
        {
          title: 'Власна тікет-підтримка',
          desc: 'Усе листування щодо замовлення зберігається в особистому тікеті з історією статусів.',
        },
      ],
      faqTitle: 'ЧАСТІ ЗАПИТАННЯ',
      faqs: [
        {
          q: 'Як швидко зараховуються вірти після замовлення?',
          a: 'Зазвичай видача займає від 2 до 10 хвилин після підтвердження оплати. Статус замовлення одразу оновлюється у вкладці «Покупки».',
        },
        {
          q: 'Що робити, якщо я помилився із сервером?',
          a: 'Одразу відкрийте тікет у розділі «Підтримка», оберіть категорію «Помилка в сервері», вкажіть номер замовлення (#RP-...) та потрібний сервер — оператор перенаправить видачу.',
        },
        {
          q: 'Де подивитися статус мого звернення?',
          a: 'Усі ваші тікети, відповіді підтримки та статуси (Відкрито, У роботі, Закрито) знаходяться на сторінці «Підтримка».',
        },
      ],
      ctaBuy: 'ПЕРЕЙТИ ДО ПОКУПОК',
      ctaSupport: 'НАПИСАТИ В ПІДТРИМКУ',
      supportContactsLabel: 'Служба підтримки та контакти:',
      legalSectionTitle: 'Правова документація',
      legalDocs: {
        openBtn: 'Відкрити →',
        termsBtn: 'Правила користування',
        privacyBtn: 'Політика конфіденційності',
        cookiesBtn: 'Політика cookie',
        legalBtn: 'Юридична інформація',
        closeBtn: 'Закрити',
        termsTitle: 'Правила користування сервісом',
        termsText: '1. Загальні положення\nЦі Правила регулюють порядок надання послуг інтернет-магазину RobPay (rob-pay.store) із продажу ігрової валюти (віртів) для гри Rob Run.\n\n2. Оформлення та оплата замовлень\nКористувач самостійно обирає сервер, суму замовлення та спосіб оплати. Після підтвердження оплати замовлення передається в обробку для видачі віртів.\n\n3. Безпека та відповідальність\nСервіс гарантує конфіденційність персональних даних і захист усіх транзакцій. Адміністрація не несе відповідальності за збої на ігрових серверах Rob Run, що знаходяться поза зоною нашого контролю.',
        privacyTitle: 'Політика конфіденційності',
        privacyText: 'Ця Політика описує, які дані збираються під час використання сайту та сервісів RobPay, а також як ці дані обробляються і захищаються.\n\nЯкі дані можуть збиратися:\nДані облікового запису (логін, нікнейм, прив’язаний email), технічні ідентифікатори та відомості про транзакції — в обсязі, необхідному для надання функціоналу та забезпечення безпеки.\n\nЯк використовуються дані:\nМи використовуємо дані для автентифікації, підтримки роботи сервісу, запобігання зловживанням, покращення користувацького досвіду та обробки звернень до служби підтримки araeze67@gmail.com.\n\nЗахист даних:\nУсі персональні дані та паролі зберігаються на захищених серверах із застосуванням надійного шифрування. Передача даних стороннім особам виключена.',
        cookiesTitle: 'Політика cookie',
        cookiesText: 'Сайт RobPay використовує файли cookie та аналогічні технології для забезпечення коректної роботи авторизації, сесій користувачів і збереження мовних налаштувань.\n\nПродовжуючи користуватися нашим сайтом, ви погоджуєтеся з використанням файлів cookie відповідно до цієї політики. Ви можете в будь-який момент вимкнути збереження cookie у налаштуваннях свого браузера.',
        legalTitle: 'Юридична інформація',
        legalText: 'Інформація на цій сторінці призначена для ознайомлення та може оновлюватися без попереднього повідомлення.\n\nВідповідальність:\nАдміністрація сервісу RobPay не несе відповідальності за будь-які прямі чи непрямі збитки, що виникли внаслідок використання матеріалів, програмного забезпечення або рекомендацій, розміщених на сайті.\n\nЗ усіх питань ви можете звертатися на нашу офіційну пошту підтримки: araeze67@gmail.com.',
      },
    },
    account: {
      title: 'ОСОБИСТИЙ КАБІНЕТ ПОКУПЦЯ',
      subtitle: 'Історія ваших покупок, збережений сервер Rob Run, тікети та налаштування профілю',
      auth: {
        loginTab: 'Вхід',
        registerTab: 'Реєстрація',
        loginTitle: 'Вхід в акаунт покупця',
        registerTitle: 'Створити акаунт покупця',
        nicknameLabel: 'Ваш нікнейм',
        nicknamePlaceholder: 'Наприклад: Korsar_RR',
        loginLabel: 'Логін',
        loginPlaceholder: 'Латиниця та цифри, від 3 символів',
        emailLabel: 'Електронна пошта',
        emailPlaceholder: 'you@example.com',
        sendCodeBtn: 'Надіслати код',
        resendCodeBtn: 'Надіслати знову',
        codeSentHint: '6-значний код надіслано на пошту (діє 10 хвилин)',
        spamFolderHint: 'Якщо код не приходить, перевірте папку «Спам»',
        verifyCodeLabel: 'Код підтвердження (6 цифр)',
        verifyCodePlaceholder: '000000',
        serverLabel: 'Сервер Rob Run за замовчуванням (необов’язково)',
        serverHint: '5 цифр, з 0',
        passwordLabel: 'Пароль',
        forgotLink: 'Забули пароль?',
        forgotTitle: 'Відновлення пароля',
        forgotIdentifierLabel: 'Email або логін',
        forgotIdentifierPlaceholder: 'Введіть прив’язаний email або логін',
        forgotSendBtn: 'НАДІСЛАТИ 6-ЗНАЧНИЙ КОД',
        forgotAlreadyHaveCode: 'У мене вже є код',
        forgotNewPasswordLabel: 'Новий пароль',
        forgotConfirmPasswordLabel: 'Повторіть новий пароль',
        forgotPasswordMismatch: 'Паролі не збігаються.',
        forgotSubmitBtn: 'ЗБЕРЕГТИ НОВИЙ ПАРОЛЬ',
        forgotSuccess: 'Пароль оновлено. Тепер ви можете увійти з новим паролем.',
        backToLoginBtn: 'Повернутися до входу',
        loginSubmitBtn: 'УВІЙТИ В КАБІНЕТ',
        registerSubmitBtn: 'ЗАРЕЄСТРУВАТИСЯ',
        errorInvalid: 'Неправильний логін або пароль.',
        errorEmailRequired: 'Вкажіть коректний email та підтвердьте його 6-значним кодом.',
        errorSendCode: 'Не вдалося надіслати код',
        errorSendCodeNetwork: 'Помилка мережі під час надсилання коду',
        errorRegisterFailed: 'Помилка реєстрації',
        errorResetPassword: 'Не вдалося оновити пароль',
        errorResetPasswordNetwork: 'Помилка мережі під час скидання пароля',
        benefitsTitle: 'НАВІЩО ПОТРІБЕН ОСОБИСТИЙ КАБІНЕТ',
        benefits: [
          {
            title: 'Усі покупки в одному місці',
            desc: 'Ваші замовлення та чеки прив’язуються до акаунта й не втрачаються при зміні пристрою або браузера.',
          },
          {
            title: 'Автозаповнення сервера',
            desc: 'Збережіть ваш сервер (#eu - 0....) у профілі — він одразу підставиться під час нового замовлення.',
          },
          {
            title: 'Іменні тікети та відгуки',
            desc: 'У підтримці та відгуках відображається ваш нікнейм, а всі звернення завжди під рукою.',
          },
        ],
      },
      profile: {
        memberSince: 'У RobPay з',
        savedServer: 'Сервер за замовчуванням',
        noServer: 'Не вказано',
        logoutBtn: 'Вийти',
        buyMoreBtn: 'КУПИТИ ВІРТИ',
        openSupportBtn: 'ПІДТРИМКА',
        stats: {
          orders: 'Усього замовлень',
          virtsBought: 'Куплено віртів',
          totalSpent: 'Сума оплат',
          activeTickets: 'Активні тікети',
        },
        tabs: {
          orders: 'Мої замовлення',
          tickets: 'Мої тікети',
          settings: 'Налаштування профілю',
          roles: 'Керування ролями',
        },
        ordersEmpty: 'У вас поки що немає замовлень. Перейдіть до розділу «Покупки», щоб оформити перше.',
        ticketsEmpty: 'У вас поки що немає звернень у підтримку.',
        settingsTitle: 'Дані профілю',
        saveProfileBtn: 'ЗБЕРЕГТИ ЗМІНИ',
        savedSuccess: 'Профіль оновлено.',
        passwordSectionTitle: 'Зміна пароля',
        currentPasswordLabel: 'Поточний пароль',
        newPasswordLabel: 'Новий пароль',
        changePasswordBtn: 'ОНОВИТИ ПАРОЛЬ',
        passwordChangedSuccess: 'Пароль успішно змінено.',
      },
    },
    authNotice: {
      signedInPrefix: 'Ви увійшли в акаунт',
      signedOutPrefix: 'Ви вийшли з акаунта',
    },
    notifications: {
      ticketOpenedPrefix: 'Звернення',
      ticketOpenedSuffix: 'було відкрито!',
      urgentTag: 'Терміново',
      newOrderPrefix: 'Нове замовлення',
      newMessagePrefix: 'Нове повідомлення у зверненні',
    },
    footer: {
      prefix: 'Залишилися запитання? — заходь у наш діскорд-сервер ',
      middle: ' або ',
      supportLink: 'створи звернення в підтримку',
      suffix: '!',
    },
    wallet: {
      applePayTitle: 'Оплата Apple Pay',
      googlePayTitle: 'Оплата Google Pay',
      backToOrders: 'До замовлень',
      loadingSession: 'Завантаження платіжної сесії...',
      prepareError: 'Не вдалося підготувати рахунок для Apple Pay / Google Pay.',
    },
  },
};

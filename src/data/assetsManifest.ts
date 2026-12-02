// Paths under public/ are relative to the deployment base. Reference paths are workspace-relative.
export type PublicAssetPath = `assets/${string}`;
export type ReferenceAssetPath = `assets-ref/${string}`;

export interface AvailableAsset<Path extends PublicAssetPath | ReferenceAssetPath = PublicAssetPath> {
  readonly status: 'available';
  readonly path: Path;
  readonly width: number;
  readonly height: number;
  readonly bytes: number;
  readonly transparent: boolean;
  readonly sha256: string;
  readonly titleZh?: string;
  readonly source: {
    readonly library: 'bangdream' | 'sakikoRecon';
    readonly path: string;
    readonly inputs?: readonly string[];
  };
}

export interface PlannedAsset {
  readonly status: 'planned';
  readonly milestone: 2;
  readonly path: PublicAssetPath;
}

export interface CharacterArt {
  readonly uniform: AvailableAsset;
  readonly avatar: AvailableAsset;
  readonly stage?: AvailableAsset;
}

export interface CharacterReferenceArt {
  readonly portrait: AvailableAsset<ReferenceAssetPath>;
  readonly schoolPortrait?: AvailableAsset<ReferenceAssetPath>;
  readonly fullBody?: AvailableAsset<ReferenceAssetPath>;
}

export type CharacterId = keyof typeof CHARACTER_ART;

export const CHARACTER_ART = {
  sakiko: {
    uniform: {
      status: "available", path: "assets/characters/sakiko/uniform.png",
      width: 760, height: 1160, bytes: 73383, transparent: true,
      sha256: "828a1d043eece7c44efd9a1d67f57a62e63851cc7425e5032d32951d090355f6",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/丰川祥子_形态1_制服_img_sakiko_1.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/sakiko/avatar.jpg",
      width: 132, height: 132, bytes: 9035, transparent: false,
      sha256: "72e043fe67023eb8353f250a8fcbf2b82b3a15c1a0048ac8f31b54b26e4343b6",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_sakiko.jpg"
      }
    },
    stage: {
      status: "available", path: "assets/characters/sakiko/stage.png",
      width: 760, height: 1160, bytes: 88720, transparent: true,
      sha256: "795e79c24c7674adac6bc474910d038006cafea8331a926c56d1c9b25d368623",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/丰川祥子_形态2_演出服_img_sakiko_2.png"
      }
    }
  },
  uika: {
    uniform: {
      status: "available", path: "assets/characters/uika/uniform.png",
      width: 760, height: 1160, bytes: 64795, transparent: true,
      sha256: "ce1be2bb7e42d4693a3cc661a1826d2d366f5d10fe2bfa89ebca937d0e6ea38f",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/三角初华_形态1_制服_img_uika_1.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/uika/avatar.jpg",
      width: 132, height: 132, bytes: 6525, transparent: false,
      sha256: "3f07c6901b4df3f4e16f4fd24ed0894e0a287b1d50861ae4047dff94a98c4421",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_uika.jpg"
      }
    },
    stage: {
      status: "available", path: "assets/characters/uika/stage.png",
      width: 760, height: 1160, bytes: 84425, transparent: true,
      sha256: "65c2dabe4404d39754e752658c7b3ddd56ef33de8e53a2249e6cc58b1f4800e8",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/三角初华_形态2_演出服_img_uika_2.png"
      }
    }
  },
  mutsumi: {
    uniform: {
      status: "available", path: "assets/characters/mutsumi/uniform.png",
      width: 760, height: 1160, bytes: 78420, transparent: true,
      sha256: "6d588d8cb99e70e028945cbe2656e10373c6cf57e1058cd6a51d22a6f2d357ac",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/若叶睦_形态1_制服_img_mutsumi_1.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/mutsumi/avatar.jpg",
      width: 132, height: 132, bytes: 7528, transparent: false,
      sha256: "9a4e5e3ccc1838427ddd5157e5ef9f68f613a76ac5a1be85cf39fb26c0c4dcf9",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_mutsumi.jpg"
      }
    },
    stage: {
      status: "available", path: "assets/characters/mutsumi/stage.png",
      width: 760, height: 1160, bytes: 62552, transparent: true,
      sha256: "323521488ea2cad7abd0facb88dede5fb1c589e7faa9b244b44613119b5b563b",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/若叶睦_形态2_演出服_img_mutsumi_2.png"
      }
    }
  },
  umiri: {
    uniform: {
      status: "available", path: "assets/characters/umiri/uniform.png",
      width: 760, height: 1160, bytes: 72208, transparent: true,
      sha256: "3b64cee671278b36be017c8a7093bd2a6a31c052d8314203613be024580dcaf6",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/八幡海铃_形态1_制服_img_umiri_1.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/umiri/avatar.jpg",
      width: 132, height: 132, bytes: 6844, transparent: false,
      sha256: "582ae1bbf711d334b5c5fe7074ed153f8cb4ba392343e98d65dc247afd06272e",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_umiri.jpg"
      }
    },
    stage: {
      status: "available", path: "assets/characters/umiri/stage.png",
      width: 760, height: 1160, bytes: 53215, transparent: true,
      sha256: "b4155a322a00bb5c6493791d5bdea929ac59bcefb3e0b77fafa491e4c3e4648a",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/八幡海铃_形态2_演出服_img_umiri_2.png"
      }
    }
  },
  nyamu: {
    uniform: {
      status: "available", path: "assets/characters/nyamu/uniform.png",
      width: 760, height: 1160, bytes: 61294, transparent: true,
      sha256: "2f8284bfb406882d249b8aec0ff46490649c1ab593d6b508eb372f2de5275e56",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/祐天寺喵梦_形态1_制服_img_nyamu_1.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/nyamu/avatar.jpg",
      width: 132, height: 132, bytes: 7949, transparent: false,
      sha256: "5201c7b91bb496f09cc1a71b7d695cf6b849e96d8a3c91c40ec56117eba7e30d",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_nyamu.jpg"
      }
    },
    stage: {
      status: "available", path: "assets/characters/nyamu/stage.png",
      width: 760, height: 1160, bytes: 53425, transparent: true,
      sha256: "8612f073998bb114223c89fdc86de837ae5fb7a72a66a0e9a9fbd9e02f529c6e",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/祐天寺喵梦_形态2_演出服_img_nyamu_2.png"
      }
    }
  },
  tomori: {
    uniform: {
      status: "available", path: "assets/characters/tomori/uniform.png",
      width: 1150, height: 1741, bytes: 442045, transparent: true,
      sha256: "7ba4cfbd162eec0556140b433e787bbf53a11a3b9520b3816804cf138c183a81",
      source: {
        library: "bangdream",
        path: "MyGO_立绘/高松灯_body_tomori.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/tomori/avatar.jpg",
      width: 108, height: 108, bytes: 5188, transparent: false,
      sha256: "f149453be3e42c824a8c276ca5704d67f7550c5e003c45e14d75115c9eec3a76",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_tomori.jpg"
      }
    }
  },
  anon: {
    uniform: {
      status: "available", path: "assets/characters/anon/uniform.png",
      width: 1150, height: 1741, bytes: 506768, transparent: true,
      sha256: "62d83099e652e6db432318142eb0e3b365f7747b69263710a512bde98187baaa",
      source: {
        library: "bangdream",
        path: "MyGO_立绘/千早爱音_body_anon.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/anon/avatar.jpg",
      width: 108, height: 108, bytes: 6543, transparent: false,
      sha256: "e26150180cb3d8722fbf705fe9ca2f454dc7252f239708702fcd289b16fb7e55",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_anon.jpg"
      }
    }
  },
  soyo: {
    uniform: {
      status: "available", path: "assets/characters/soyo/uniform.png",
      width: 1150, height: 1741, bytes: 453951, transparent: true,
      sha256: "73a4cbf1127059e2fead8d8e85db88e987000fe2420f1316ab7a4a945fb44508",
      source: {
        library: "bangdream",
        path: "MyGO_立绘/长崎爽世_body_soyo.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/soyo/avatar.jpg",
      width: 108, height: 108, bytes: 6128, transparent: false,
      sha256: "65444611a1d950bcc7ae5e1e05a16cd4452b551401af1abe3e3f7952a4f0e011",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_soyo.jpg"
      }
    }
  },
  taki: {
    uniform: {
      status: "available", path: "assets/characters/taki/uniform.png",
      width: 1150, height: 1741, bytes: 527931, transparent: true,
      sha256: "195dfd1d14c40cf1ab9777f310c00720bd7a2c92b22d8d6407178e711e4a7e4b",
      source: {
        library: "bangdream",
        path: "MyGO_立绘/椎名立希_body_taki.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/taki/avatar.jpg",
      width: 108, height: 108, bytes: 5245, transparent: false,
      sha256: "b29ce24df6aa35bf57d82beaa1746526ebf4e1eed848e96db99642282b6b7ee2",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_taki.jpg"
      }
    }
  },
  rana: {
    uniform: {
      status: "available", path: "assets/characters/rana/uniform.png",
      width: 1150, height: 1741, bytes: 323726, transparent: true,
      sha256: "31e5d334e408b7bf25691357df80fcb9d11512517d8f912798e084fe8e8e91a7",
      source: {
        library: "bangdream",
        path: "MyGO_立绘/要乐奈_body_rana.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/rana/avatar.jpg",
      width: 108, height: 108, bytes: 4987, transparent: false,
      sha256: "6722f0d38ca5bf982f64822cd6192a5a4c7213ad79d7c4f70bc6017e99303229",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_rana.jpg"
      }
    }
  },
  mana: {
    uniform: {
      status: "available", path: "assets/characters/mana/uniform.png",
      width: 760, height: 1160, bytes: 65442, transparent: true,
      sha256: "688f5a59cb3ce6f85838332ae55830b65d0c725b265be98fbf3bce597478b538",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/纯田真奈_形态1_制服_img_mana_1.png"
      }
    },
    avatar: {
      status: "available", path: "assets/characters/mana/avatar.jpg",
      width: 108, height: 108, bytes: 5639, transparent: false,
      sha256: "2ffb72316dca38d091fceb2a715fc981d8066b2a35b02a7cb9dca63219c1a2f4",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_mana.jpg"
      }
    }
  }
} as const satisfies Readonly<Record<string, CharacterArt>>;

export const CHARACTER_REFERENCES = {
  sakiko: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/sakiko/portrait.jpg",
      width: 1432, height: 1764, bytes: 459085, transparent: false,
      sha256: "57668eabd90a864d509dc9c2a80602f200460900e6d5e744eff978aad3545c02",
      source: {
        library: "bangdream",
        path: "蓝底证件照/丰川祥子.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/sakiko/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 458204, transparent: false,
      sha256: "9126c9846e0bf0582c2ab0fb47cc6756816a14cdf4f4c2c07b63fc8ba49f4ba4",
      source: {
        library: "bangdream",
        path: "蓝底证件照/丰川祥子校服.png"
      }
    }
  },
  uika: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/uika/portrait.jpg",
      width: 1432, height: 1764, bytes: 354750, transparent: false,
      sha256: "c8b33f6558f6dca7792050b888af6e7fa427e9540bc52ddd542a62427c4db879",
      source: {
        library: "bangdream",
        path: "蓝底证件照/三角初华.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/uika/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 414713, transparent: false,
      sha256: "b019ce0727b9595c85805d48d05bf4858c3535e904747a069ab411fca380f2a6",
      source: {
        library: "bangdream",
        path: "蓝底证件照/三角初华校服.png"
      }
    }
  },
  mutsumi: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/mutsumi/portrait.jpg",
      width: 1432, height: 1764, bytes: 447896, transparent: false,
      sha256: "1f9482b8930d818527487669ace1c47f69b327c87027308f59d9b0efdb919197",
      source: {
        library: "bangdream",
        path: "蓝底证件照/若叶睦.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/mutsumi/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 406460, transparent: false,
      sha256: "0393a5aabd934601a3030caa564634da2281f7f59cab241fb64456eae3074f03",
      source: {
        library: "bangdream",
        path: "蓝底证件照/若叶睦校服.png"
      }
    }
  },
  umiri: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/umiri/portrait.jpg",
      width: 1432, height: 1764, bytes: 383756, transparent: false,
      sha256: "0dd105ecf134c691ad85ee56c6fff70686bdf1e12fac5cb9c510c95807d7d456",
      source: {
        library: "bangdream",
        path: "蓝底证件照/八幡海玲.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/umiri/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 394992, transparent: false,
      sha256: "8a166a4d373911266effd483380c42a751bc0a1ea75a77710c638930a714d214",
      source: {
        library: "bangdream",
        path: "蓝底证件照/八幡海玲校服.png"
      }
    }
  },
  nyamu: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/nyamu/portrait.jpg",
      width: 1432, height: 1764, bytes: 372093, transparent: false,
      sha256: "96aed43425858e859188076a1d390b35e42b55386dba3a1fc1c0003ebc73e934",
      source: {
        library: "bangdream",
        path: "蓝底证件照/佑天寺若麦.png"
      }
    }
  },
  tomori: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/tomori/portrait.jpg",
      width: 1432, height: 1764, bytes: 386626, transparent: false,
      sha256: "28b146f87bef128ad77568273945deed75051d439be23318df9e251e1f011bdf",
      source: {
        library: "bangdream",
        path: "蓝底证件照/高松灯.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/tomori/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 383417, transparent: false,
      sha256: "30690547f219f1c64d0f2fad88cb122531cb1941788f800611f557da8eed81f4",
      source: {
        library: "bangdream",
        path: "蓝底证件照/高松灯校服.png"
      }
    }
  },
  anon: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/anon/portrait.jpg",
      width: 1432, height: 1764, bytes: 415978, transparent: false,
      sha256: "18258a02783a2dbd33e04bb21feaa1315fd7520a99c9337eba0ca5445068ef9f",
      source: {
        library: "bangdream",
        path: "蓝底证件照/千早爱音.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/anon/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 424158, transparent: false,
      sha256: "5157b61c0af653255525b574fbe04ca4039ee4f9c3a3407d02944e42952c7ff4",
      source: {
        library: "bangdream",
        path: "蓝底证件照/千早爱音校服.png"
      }
    }
  },
  soyo: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/soyo/portrait.jpg",
      width: 1432, height: 1764, bytes: 438696, transparent: false,
      sha256: "1e3100492e7a63ba793eb2b567a83c8f04582856cc2e624cac6dff346bafed8f",
      source: {
        library: "bangdream",
        path: "蓝底证件照/长崎素世.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/soyo/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 448141, transparent: false,
      sha256: "0739166ea0d54cb9caaa0c04debde4116f28ccb1f5a9a83176894fe1626795d5",
      source: {
        library: "bangdream",
        path: "蓝底证件照/长崎素世校服.png"
      }
    }
  },
  taki: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/taki/portrait.jpg",
      width: 1432, height: 1764, bytes: 365823, transparent: false,
      sha256: "e549be363ea7d6d57060c4a2410adb6da17c0043386e26b93023594fa977e631",
      source: {
        library: "bangdream",
        path: "蓝底证件照/稚名立希.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/taki/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 398913, transparent: false,
      sha256: "a19cb754af5b4563d15cdd193cbf90f42c02dc45a785d39ee2d144f5bc72214e",
      source: {
        library: "bangdream",
        path: "蓝底证件照/稚名立希校服.png"
      }
    }
  },
  rana: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/rana/portrait.jpg",
      width: 1432, height: 1764, bytes: 365434, transparent: false,
      sha256: "9c9c2f72a31e491264ca160c5ef88a830a12286d667a86abb2d057e806fcaa16",
      source: {
        library: "bangdream",
        path: "蓝底证件照/要乐奈.png"
      }
    },
    schoolPortrait: {
      status: "available", path: "assets-ref/bangdream/rana/school-portrait.jpg",
      width: 1432, height: 1764, bytes: 398497, transparent: false,
      sha256: "df70b5c4ca106d27f112e8d007a59670f7bceb4bbc1043172a4e3e7400917cfe",
      source: {
        library: "bangdream",
        path: "蓝底证件照/要乐奈校服.png"
      }
    }
  },
  mana: {
    portrait: {
      status: "available", path: "assets-ref/bangdream/mana/portrait.jpg",
      width: 108, height: 108, bytes: 5639, transparent: false,
      sha256: "2ffb72316dca38d091fceb2a715fc981d8066b2a35b02a7cb9dca63219c1a2f4",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/头像_nav_mana.jpg"
      }
    },
    fullBody: {
      status: "available", path: "assets-ref/bangdream/mana/full-body.png",
      width: 760, height: 1160, bytes: 65442, transparent: true,
      sha256: "688f5a59cb3ce6f85838332ae55830b65d0c725b265be98fbf3bce597478b538",
      source: {
        library: "bangdream",
        path: "Avemujica_立绘/纯田真奈_形态1_制服_img_mana_1.png"
      }
    }
  }
} as const satisfies Readonly<Record<CharacterId, CharacterReferenceArt>>;

const SAKIKO_SPRITE = {
  status: "available", path: "assets/chibi/sakiko.png",
  width: 683, height: 1007, bytes: 608110, transparent: true,
  sha256: "940a5c597acfb431d8d4f55097a84e6783bcb26d1c6c443aedadcd5458d0c320",
  source: {
    library: "sakikoRecon",
    path: "assets/images/assets/sakiko_front.png"
  }
} as const satisfies AvailableAsset;

// Sequences retain source frame order. Walk sprites face left.
export const SAKIKO_CHIBI = {
  front: SAKIKO_SPRITE,
  left: {
    status: "available", path: "assets/chibi/sakiko-frames/left.png",
    width: 545, height: 961, bytes: 444753, transparent: true,
    sha256: "27fe8793792532ca2aa0c129093ef69f52a6b99d263672d5dfa34207bd978668",
    source: {
      library: "sakikoRecon",
      path: "assets/images/assets/sakiko_left.png"
    }
  },
  sequences: {
    idle: [
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-00.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "f5811a36d05500875e3b7f3d11f0670c78048691bd94aacb178bc8724e479734",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_00.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-01.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "f5811a36d05500875e3b7f3d11f0670c78048691bd94aacb178bc8724e479734",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_01.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-02.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "48fe68370daccbe606c1fb871f22059f190f2430856f0470d6f1b73997ea80c7",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_02.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-03.png",
        width: 320, height: 420, bytes: 146725, transparent: true,
        sha256: "dafe1b42030e635599e3407cab72846fbf2bed8084e3e720b155ca55e37726cc",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_03.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-04.png",
        width: 320, height: 420, bytes: 146725, transparent: true,
        sha256: "dafe1b42030e635599e3407cab72846fbf2bed8084e3e720b155ca55e37726cc",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_04.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-05.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "48fe68370daccbe606c1fb871f22059f190f2430856f0470d6f1b73997ea80c7",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_05.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-06.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "f5811a36d05500875e3b7f3d11f0670c78048691bd94aacb178bc8724e479734",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_06.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/idle-07.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "f5811a36d05500875e3b7f3d11f0670c78048691bd94aacb178bc8724e479734",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/idle_07.png"
        }
      }
    ],
    walk: [
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-00.png",
        width: 320, height: 420, bytes: 119583, transparent: true,
        sha256: "07e7b2e0007d539c194eff59ad8dc15b7bdb206b2181d5f14d7a6103dc2ee8dd",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_00.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-01.png",
        width: 320, height: 420, bytes: 120776, transparent: true,
        sha256: "998c31d6b560667768f381ebdd594fc77b7ef98bbbab3385d6a8df842180a579",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_01.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-02.png",
        width: 320, height: 420, bytes: 121160, transparent: true,
        sha256: "7089597817b278d53583d91ad7256fa342c7681d032dd472fd95427f587ade74",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_02.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-03.png",
        width: 320, height: 420, bytes: 121183, transparent: true,
        sha256: "f73640f56ecef0ca1d5343a323e89081f041befd0f975705fc53fc2a40ac9df1",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_03.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-04.png",
        width: 320, height: 420, bytes: 120098, transparent: true,
        sha256: "f1f524719b8a3504f13e87b57abf18bac48bd4b3ab4bb671466e1bd7b40dd02f",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_04.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-05.png",
        width: 320, height: 420, bytes: 121115, transparent: true,
        sha256: "9ced2ab538b536345fc4f3bbc673a7fc25fab5407961c94a4465a71309e5bdb2",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_05.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-06.png",
        width: 320, height: 420, bytes: 121005, transparent: true,
        sha256: "d219bcb7e2817d610f074e917dece19b387eb9cfd49d77054e7cf6c8e59ab622",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_06.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/walk-07.png",
        width: 320, height: 420, bytes: 120832, transparent: true,
        sha256: "1ed6244a7a90f0f601ced9f87cf218831e50899628eccf734e777f42c5cef8dd",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/walk_07.png"
        }
      }
    ],
    bow: [
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-00.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "f5811a36d05500875e3b7f3d11f0670c78048691bd94aacb178bc8724e479734",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_00.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-01.png",
        width: 320, height: 420, bytes: 153666, transparent: true,
        sha256: "50ba096ea1c1c675b53ba00b6c17053daa83398ea5b873241d2ea28d2579dff8",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_01.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-02.png",
        width: 320, height: 420, bytes: 152449, transparent: true,
        sha256: "6160a8abfac1b525f3299ef5e8173580ae7a3de3806c5ec2bc5cd210f33d2d21",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_02.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-03.png",
        width: 320, height: 420, bytes: 148035, transparent: true,
        sha256: "e4e79b577dce8af8a609876abe1998f09fbce14a5cac769cc82997cc4b0f1d1e",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_03.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-04.png",
        width: 320, height: 420, bytes: 140901, transparent: true,
        sha256: "e5f682432ceb3e05cf8a889eb5222deb1f65e52f6e2be091f8a412528ad52ac0",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_04.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-05.png",
        width: 320, height: 420, bytes: 134949, transparent: true,
        sha256: "ca862f1faf34517f4e02343753995ab7fe2cc12f7e379b724e4de43de94453f2",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_05.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-06.png",
        width: 320, height: 420, bytes: 114497, transparent: true,
        sha256: "be26124ce0893418621c87367bf56ef41bba3dd6ad58bff89aa9549f4dbbfd4c",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_06.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-07.png",
        width: 320, height: 420, bytes: 114497, transparent: true,
        sha256: "be26124ce0893418621c87367bf56ef41bba3dd6ad58bff89aa9549f4dbbfd4c",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_07.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-08.png",
        width: 320, height: 420, bytes: 114497, transparent: true,
        sha256: "be26124ce0893418621c87367bf56ef41bba3dd6ad58bff89aa9549f4dbbfd4c",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_08.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-09.png",
        width: 320, height: 420, bytes: 131583, transparent: true,
        sha256: "a7091cfec5a1649cdff8a233514bae760cfd7a6d42c39f5b9178bbb3586c0228",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_09.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-10.png",
        width: 320, height: 420, bytes: 139142, transparent: true,
        sha256: "4a0904d68e33b485d4c42e8ea202f61ba75f2c0794d32897b8f939511b2a74ce",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_10.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-11.png",
        width: 320, height: 420, bytes: 145092, transparent: true,
        sha256: "6f0b7d9fb68f7edfecd9d9084d0952451ee28c6f0a666ea9c8875eb7fc014588",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_11.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-12.png",
        width: 320, height: 420, bytes: 150352, transparent: true,
        sha256: "db20b796cb99ee442102afcebb5d6023898b085cd1042ec38d69c2511e8075ac",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_12.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-13.png",
        width: 320, height: 420, bytes: 153945, transparent: true,
        sha256: "bd532e9d6b6524a7fd3f37a6c8d59f77df55585c33bdda0fabd74c7bb9546634",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_13.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-14.png",
        width: 320, height: 420, bytes: 152968, transparent: true,
        sha256: "317a0b74e532960795984e8b451de41153cc2b82f93b7b9b1b6400284d859f78",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_14.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/bow-15.png",
        width: 320, height: 420, bytes: 141882, transparent: true,
        sha256: "f5811a36d05500875e3b7f3d11f0670c78048691bd94aacb178bc8724e479734",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/bow_15.png"
        }
      }
    ],
    audio: [
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-00.png",
        width: 560, height: 752, bytes: 225616, transparent: true,
        sha256: "ef0dd96d8835c4eefafd0d51e0585226dec3c895877105c9b23e58bba1267037",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_000.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-01.png",
        width: 560, height: 752, bytes: 246439, transparent: true,
        sha256: "f7cff727c05e07d97a56c341835284e212e39b0693a2e99067ad07e9971c5456",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_001.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-02.png",
        width: 560, height: 752, bytes: 316055, transparent: true,
        sha256: "6cdc5a58b710f1335d348226a754d770fabebd0483b163e74d6339d0b355d0e4",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_002.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-03.png",
        width: 560, height: 752, bytes: 330355, transparent: true,
        sha256: "9cb157d937fe25dd69273a7ca443e4ffb1b03fbab72ce6ae384b6cc6d4126ab5",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_003.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-04.png",
        width: 560, height: 752, bytes: 341021, transparent: true,
        sha256: "2836045f1fbd2168d2b87fd47392ef79962595eace83757ff6224a3d96edc187",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_004.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-05.png",
        width: 560, height: 752, bytes: 338296, transparent: true,
        sha256: "054c78344c39507c8a5ecc0b14dd22fa79c5fddfc3cdbe4b20a467d36bee7c72",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_005.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-06.png",
        width: 560, height: 752, bytes: 343098, transparent: true,
        sha256: "7ce70c6cfa15306d783f492af14ec619f263e9d33581b918e475a4bb316e5d1e",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_006.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-07.png",
        width: 560, height: 752, bytes: 344363, transparent: true,
        sha256: "0cabdb1c55e5c0eba22a8645aca37027f382380fa11f38d777e061086c2f936c",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_007.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-08.png",
        width: 560, height: 752, bytes: 343615, transparent: true,
        sha256: "388cb4d23242cd9895088f7c97a2bea12906e284a1a5418070c17a97c98f66bc",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_008.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/audio-09.png",
        width: 560, height: 752, bytes: 343999, transparent: true,
        sha256: "343e8b9a102ac73894b6817d6be9aaf582bd84ae0b47cbd3967e693201ac33f6",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/audio_player_009.png"
        }
      }
    ],
    pianoLoop: [
      {
        status: "available", path: "assets/chibi/sakiko-frames/piano-loop-00.png",
        width: 320, height: 420, bytes: 134832, transparent: true,
        sha256: "92adda6a747798a75b97e6ee9ed4d6734da5b59b468e3883c6b1f94220038f17",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/song_piano_loop_00.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/piano-loop-01.png",
        width: 320, height: 420, bytes: 137788, transparent: true,
        sha256: "3cd1f7248f3067f5460fa5f938a0e75dcdd7bf1f2e9f265d9fe33bec43860f79",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/song_piano_loop_01.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/piano-loop-02.png",
        width: 320, height: 420, bytes: 135290, transparent: true,
        sha256: "5fc6b406860cc845136024a3495895840ad6399397394a21961f4067b99a45d9",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/song_piano_loop_02.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/piano-loop-03.png",
        width: 320, height: 420, bytes: 135055, transparent: true,
        sha256: "f0c02be6c241255ac088e25bac156bb452faa29daead8829262c64e744a4b4d0",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/song_piano_loop_03.png"
        }
      }
    ],
    sleep: [
      {
        status: "available", path: "assets/chibi/sakiko-frames/sleep-00.png",
        width: 334, height: 507, bytes: 253770, transparent: true,
        sha256: "79f991e7c976b79cc328891790cce79dffc4911ee896818dd0fe8a96e0c1422e",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/sakiko_nap00.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/sleep-01.png",
        width: 332, height: 506, bytes: 246293, transparent: true,
        sha256: "cedce1ae01c977c0c16ddb7c9afc6b5ad7bd72bf687559bf65e26ccdc6454309",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/sakiko_nap01.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/sleep-02.png",
        width: 332, height: 409, bytes: 223312, transparent: true,
        sha256: "c0d29ff763bd820ea1bb9887595396e133908945357bfa1ffadc6a18299f1216",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/sakiko_nap02.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/sleep-03.png",
        width: 329, height: 405, bytes: 221862, transparent: true,
        sha256: "38b6aea3afa703179d5e121eba95694485812e1c9a58ef80d0fa54fac502b17f",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/sakiko_nap03.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/sleep-04.png",
        width: 331, height: 402, bytes: 219894, transparent: true,
        sha256: "e1588c827bf9744ebe72c8e23869ac0489fc4e2ae3474b06216e8bc1f0320710",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/sakiko_nap04.png"
        }
      },
      {
        status: "available", path: "assets/chibi/sakiko-frames/sleep-05.png",
        width: 319, height: 399, bytes: 212892, transparent: true,
        sha256: "1f10982187eda2aead5f262fff783a5f316b01b3b761bc1d166daf184112b243",
        source: {
          library: "sakikoRecon",
          path: "assets/images/assets/frames/sakiko_nap05.png"
        }
      }
    ]
  },
  styleReference: {
    status: "available", path: "assets-ref/chibi/sakiko_style_ref.png",
    width: 1280, height: 700, bytes: 636521, transparent: false,
    sha256: "8d47ed888ddea66a8f380225186fd948a9fe6c1e5cfc8c8b64e0b48b4f06d9b7",
    source: {
      library: "sakikoRecon",
      path: "assets/images/assets/{sakiko_front.png,sakiko_left.png,frames/}",
      inputs: [
        "assets/images/assets/sakiko_front.png",
        "assets/images/assets/sakiko_left.png",
        "assets/images/assets/frames/idle_04.png",
        "assets/images/assets/frames/walk_03.png",
        "assets/images/assets/frames/bow_08.png",
        "assets/images/assets/frames/audio_player_005.png",
        "assets/images/assets/frames/song_piano_loop_02.png",
        "assets/images/assets/frames/sakiko_nap05.png"
      ]
    },
    titleZh: "祥子 Q 版动作参考"
  }
} as const;

export const CHARACTER_CHIBIS = {
  sakiko: SAKIKO_SPRITE,
  uika: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-uika.png"
  },
  mutsumi: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-mutsumi.png"
  },
  umiri: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-umiri.png"
  },
  nyamu: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-nyamu.png"
  },
  tomori: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-tomori.png"
  },
  anon: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-anon.png"
  },
  soyo: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-soyo.png"
  },
  taki: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-taki.png"
  },
  rana: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-rana.png"
  },
  mana: {
    status: "planned",
    milestone: 2,
    path: "assets/generated/chibi-mana.png"
  }
} as const satisfies Readonly<Record<CharacterId, AvailableAsset | PlannedAsset>>;

export const RPG_ICONS = {
  "cucumber-bag": {
    status: "available", path: "assets/rpg-icons/cucumber-bag.png",
    width: 1254, height: 1254, bytes: 1430352, transparent: true,
    sha256: "85eeef32ba0ff30e62be6781ae01633cdba4a1c9db17a3bf43e7b923c493ddfd",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e4%b8%80%e8%a2%8b%e9%bb%84%e7%93%9c.png"
    },
    titleZh: "一袋黄瓜"
  },
  "matcha-candy": {
    status: "available", path: "assets/rpg-icons/matcha-candy.png",
    width: 1254, height: 1254, bytes: 1399865, transparent: true,
    sha256: "b25bbedd89100d0edbfafc25fec73a9bc942bb379c789a1ee9436d49dec4d82f",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e6%8a%b9%e8%8c%b6%e7%b3%96%e6%9e%9c.png"
    },
    titleZh: "抹茶糖果"
  },
  "star-stone": {
    status: "available", path: "assets/rpg-icons/star-stone.png",
    width: 1254, height: 1254, bytes: 1080805, transparent: true,
    sha256: "2779913371bed797e4867116dda4cb1f5bdace50f11930785697773bcf9ff3d5",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e6%98%9f%e5%9e%8b%e7%9f%b3%e5%a4%b4.png"
    },
    titleZh: "星型石头"
  },
  "handwritten-note": {
    status: "available", path: "assets/rpg-icons/handwritten-note.png",
    width: 1254, height: 1254, bytes: 1161048, transparent: true,
    sha256: "c6075f5a8b046f7e46b3470c3182c6c823398d8e9ad77eb07f3f3d351fe76685",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e6%89%8b%e5%86%99%e4%be%bf%e7%ad%be.png"
    },
    titleZh: "手写便签"
  },
  "togawa-credit-card": {
    status: "available", path: "assets/rpg-icons/togawa-credit-card.png",
    width: 1254, height: 1254, bytes: 1071069, transparent: true,
    sha256: "caeee78e06c1c7146dd40c342c96185dedfdd64b1a3f6a6b37f1e657d9794a66",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e4%b8%b0%e5%b7%9d%e5%ae%b6%e7%9a%84%e4%bf%a1%e7%94%a8%e5%8d%a1.png"
    },
    titleZh: "丰川家的信用卡"
  },
  "doll-theater-proposal": {
    status: "available", path: "assets/rpg-icons/doll-theater-proposal.png",
    width: 1254, height: 1254, bytes: 1432648, transparent: true,
    sha256: "68895f0ac7dac696e26024ad8aa2868835a7e2a7824c38493e586fe5f8b18fe3",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e4%ba%ba%e5%81%b6%e5%89%a7%e5%9c%ba%e4%bc%81%e5%88%92%e4%b9%a6.png"
    },
    titleZh: "人偶剧场企划书"
  },
  "joint-proposal": {
    status: "available", path: "assets/rpg-icons/joint-proposal.png",
    width: 1254, height: 1254, bytes: 1325298, transparent: true,
    sha256: "06fe90eb2fd8e7169fab1707178515cc40b5bc6884fed804036392caf1b4522c",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e5%85%b1%e5%90%8c%e4%bc%81%e5%88%92%e4%b9%a6.png"
    },
    titleZh: "共同企划书"
  },
  tensura: {
    status: "available", path: "assets/rpg-icons/tensura.png",
    width: 1254, height: 1254, bytes: 1624722, transparent: true,
    sha256: "439cebe1dc3ac02b04e22bd44772eeff29be5561601f884be05ed20158570d2f",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e5%a4%a9%e7%b4%a0%e7%bd%97.png"
    },
    titleZh: "天素罗"
  },
  "tensura-ranch-license": {
    status: "available", path: "assets/rpg-icons/tensura-ranch-license.png",
    width: 1254, height: 1254, bytes: 1303138, transparent: true,
    sha256: "3bc8cee270e2038c9e25bc40f05c479c573212ec28c98b68b931335667282ba3",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e5%a4%a9%e7%b4%a0%e7%bd%97%e7%89%a7%e5%9c%ba%e7%bb%8f%e8%90%a5%e8%ae%b8%e5%8f%af%e8%af%81.png"
    },
    titleZh: "天素罗牧场经营许可证"
  },
  brochure: {
    status: "available", path: "assets/rpg-icons/brochure.png",
    width: 1254, height: 1254, bytes: 1315848, transparent: true,
    sha256: "5cafac56a4c2e7fb7ba4cf1344ab7e91f8623e2722e706d623c3f471c7f71edf",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e5%ae%a3%e4%bc%a0%e6%89%8b%e5%86%8c.png"
    },
    titleZh: "宣传手册"
  },
  "scout-business-card": {
    status: "available", path: "assets/rpg-icons/scout-business-card.png",
    width: 1254, height: 1254, bytes: 1114023, transparent: true,
    sha256: "52178216485debdd41933987f45d649a6bfb4dbded0b6ea255dc053a95d5649c",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e6%98%9f%e6%8e%a2%e5%90%8d%e7%89%87.png"
    },
    titleZh: "星探名片"
  },
  "fruit-tea": {
    status: "available", path: "assets/rpg-icons/fruit-tea.png",
    width: 1254, height: 1254, bytes: 1482486, transparent: true,
    sha256: "ad66102583be5b14648d98e0765af8dd90aca664df172bc5496e60766c6f25a8",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e6%b0%b4%e6%9e%9c%e8%8c%b6.png"
    },
    titleZh: "水果茶"
  },
  maracas: {
    status: "available", path: "assets/rpg-icons/maracas.png",
    width: 1254, height: 1254, bytes: 836217, transparent: true,
    sha256: "b9d308a4ebb9c558988ea36b9e0dc1ad4b633b65bd4465047b775cdd5be347bc",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e6%b2%99%e9%94%a4.png"
    },
    titleZh: "沙锤"
  },
  "actor-handbook": {
    status: "available", path: "assets/rpg-icons/actor-handbook.png",
    width: 1254, height: 1254, bytes: 1232839, transparent: true,
    sha256: "753f7a347a9c91d12e46b6ca7819e4beb07fa0e4ce3c4e5fedfd8c09bf800730",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e6%bc%94%e5%91%98%e7%9a%84%e8%87%aa%e6%88%91%e4%bf%ae%e5%85%bb.png"
    },
    titleZh: "演员的自我修养"
  },
  "magic-dice": {
    status: "available", path: "assets/rpg-icons/magic-dice.png",
    width: 1254, height: 1254, bytes: 913507, transparent: true,
    sha256: "0a47a3ead54e2c2218a6cad8818faf468728dd7c421bb80aa6f26b5bde70bfc0",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e7%a5%9e%e5%a5%87%e9%aa%b0%e5%ad%90.png"
    },
    titleZh: "神奇骰子"
  },
  "mysterious-notebook": {
    status: "available", path: "assets/rpg-icons/mysterious-notebook.png",
    width: 1254, height: 1254, bytes: 1352665, transparent: false,
    sha256: "a94fe85f1ae51444dc79ed942f77f3d42400fe9cb8c9a9be0c21cf739ac8796c",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e7%a5%9e%e7%a7%98%e7%ac%94%e8%ae%b0%e6%9c%ac.png"
    },
    titleZh: "神秘笔记本"
  },
  "sakiko-teacup": {
    status: "available", path: "assets/rpg-icons/sakiko-teacup.png",
    width: 1254, height: 1254, bytes: 862790, transparent: true,
    sha256: "46efd24f3a09855b965e4e33bb78f92ab9c8e583543a8ad5431fb209bb57a4bc",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e7%a5%a5%e5%ad%90%e4%b8%93%e7%94%a8%e7%ba%a2%e8%8c%b6%e6%9d%af.png"
    },
    titleZh: "祥子专用红茶杯"
  },
  "phone-topup-voucher": {
    status: "available", path: "assets/rpg-icons/phone-topup-voucher.png",
    width: 1254, height: 1254, bytes: 1023496, transparent: true,
    sha256: "153a38178da299e8694126e1c2ddf5f5c534e4909b2cd2c53d8ac3dd3ca112a6",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e8%af%9d%e8%b4%b9%e5%85%85%e5%80%bc%e5%88%b8.png"
    },
    titleZh: "话费充值券"
  },
  "colorful-broom": {
    status: "available", path: "assets/rpg-icons/colorful-broom.png",
    width: 1254, height: 1254, bytes: 522144, transparent: true,
    sha256: "526a0390873239a0aa1a4de82a9113212ce0f8ff372f2d2d212810f43380c18e",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e9%85%8d%e8%89%b2%e7%94%a8%e5%bf%83%e7%9a%84%e6%89%ab%e5%b8%9a.png"
    },
    titleZh: "配色用心的扫帚"
  },
  "limited-guitar-pick": {
    status: "available", path: "assets/rpg-icons/limited-guitar-pick.png",
    width: 1254, height: 1254, bytes: 1108928, transparent: true,
    sha256: "61bbb449165af87cd1259d7a37803e6d89901dc7e4dbccbf9b988aa575cfbbb1",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/%e9%99%90%e9%87%8f%e6%ac%be%e5%90%89%e4%bb%96%e6%8b%a8%e7%89%87.png"
    },
    titleZh: "限量款吉他拨片"
  },
  "oblivionis-stage-costume": {
    status: "available", path: "assets/rpg-icons/oblivionis-stage-costume.png",
    width: 1254, height: 1254, bytes: 1046647, transparent: true,
    sha256: "fc6d435459d9c7b6cccbe38c6d3eb995c5b721093b83545e9a065c41afa11010",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/ob%e6%bc%94%e5%87%ba%e6%9c%8d.png"
    },
    titleZh: "Oblivionis 演出服"
  },
  "roland-fa-08": {
    status: "available", path: "assets/rpg-icons/roland-fa-08.png",
    width: 1254, height: 1254, bytes: 993228, transparent: true,
    sha256: "506738bb9008e3c0a8be1752df6a7fcc34abf799fd945232e4af846a765cb846",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/roland%20fa-08.png"
    },
    titleZh: "罗兰 FA-08 键盘"
  },
  "roland-v-combo-vr-730": {
    status: "available", path: "assets/rpg-icons/roland-v-combo-vr-730.png",
    width: 1254, height: 1254, bytes: 805723, transparent: true,
    sha256: "c0ead53a63513c46e848a7b79acbf2bd5553e84ef8fa4d446c954fbaf1ef876e",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/icon/roland%20v-combo%20vr-730.png"
    },
    titleZh: "罗兰 V-Combo VR-730 键盘"
  }
} as const satisfies Readonly<Record<string, AvailableAsset>>;

export const RPG_STAGES = {
  ring: {
    status: "available", path: "assets/rpg-stages/ring.png",
    width: 1487, height: 768, bytes: 1186125, transparent: false,
    sha256: "55ed6bb2c0cdd06823217bd55a9f7363150d012905e5d3f4a1b74535aa681150",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/ring.png"
    },
    titleZh: "Livehouse RiNG"
  },
  circle: {
    status: "available", path: "assets/rpg-stages/circle.png",
    width: 1024, height: 768, bytes: 1056932, transparent: false,
    sha256: "db2e9c761e035c4064d51c82496c62e3aa395939aeaa6f851f3c674603de6f37",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/circle.png"
    },
    titleZh: "Livehouse CiRCLE"
  },
  "rainbow-hall": {
    status: "available", path: "assets/rpg-stages/rainbow-hall.jpg",
    width: 1920, height: 665, bytes: 500164, transparent: false,
    sha256: "913db72e0edeb061804ac573feaeffd5e3201d26377653dbb925058feb020e4d",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/%e8%99%b9%e9%a6%86.jpg"
    },
    titleZh: "虹馆"
  },
  "scarlet-devil-mansion": {
    status: "available", path: "assets/rpg-stages/scarlet-devil-mansion.png",
    width: 840, height: 539, bytes: 1046346, transparent: false,
    sha256: "2907ef16120e27c66a62fc18faa16acbf8fe41502c4a5119777ef831d58c9632",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/%e7%ba%a2%e9%ad%94%e9%a6%86.png"
    },
    titleZh: "红魔馆"
  },
  "shibuya-shopping-street": {
    status: "available", path: "assets/rpg-stages/shibuya-shopping-street.jpg",
    width: 2400, height: 1600, bytes: 2023536, transparent: false,
    sha256: "1cd97e0c44dcd59e34f0e0f25919cc651b420bc834d11f39b160b7445817d702",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/%e6%b6%a9%e8%b0%b7%e5%95%86%e4%b8%9a%e8%a1%97.jpg"
    },
    titleZh: "涩谷商业街"
  },
  budokan: {
    status: "available", path: "assets/rpg-stages/budokan.png",
    width: 1542, height: 945, bytes: 2796378, transparent: false,
    sha256: "0a70f4603c3c6cef6177a0da905d975102e1257ad224d4a4fd9eed08a79d58a9",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/%e6%ad%a6%e9%81%93%e9%a6%86.png"
    },
    titleZh: "武道馆"
  },
  mercedes: {
    status: "available", path: "assets/rpg-stages/mercedes.jpg",
    width: 1920, height: 960, bytes: 200977, transparent: false,
    sha256: "35b7730222ebef70066d1d483685e785ea34b3901456bf77cfa2993743fddded",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/%e6%a2%85%e8%b5%9b%e5%be%b7%e6%96%af.jpg"
    },
    titleZh: "梅赛德斯"
  },
  "jonan-university-gate": {
    status: "available", path: "assets/rpg-stages/jonan-university-gate.png",
    width: 1448, height: 1086, bytes: 2635096, transparent: false,
    sha256: "578fe56e27a1d78c712909c2e5451ff3d2cbe746c92f2eb99b112ae29c227ccf",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/%e5%9f%8e%e5%8d%97%e5%a4%a7%e5%ad%a6%e9%97%a8%e5%8f%a3.png"
    },
    titleZh: "城南大学门口"
  },
  "nakano-sun-plaza": {
    status: "available", path: "assets/rpg-stages/nakano-sun-plaza.jpg",
    width: 1000, height: 667, bytes: 170370, transparent: false,
    sha256: "7386fd43fdda0d1d816e1b8580b5192f07a6d3a10287f592f7d9f1f9d25410e6",
    source: {
      library: "sakikoRecon",
      path: "assets/images/dolls/images/background/stage/%e4%b8%ad%e9%87%8e%e5%a4%aa%e9%98%b3%e5%b9%bf%e5%9c%ba.jpg"
    },
    titleZh: "中野太阳广场"
  }
} as const satisfies Readonly<Record<string, AvailableAsset>>;

export const GENERATED_SCENES = {
  "hero-starfield": {
    status: "planned",
    milestone: 2,
    path: "assets/generated/hero-starfield.png"
  },
  "map-tokyo-astral": {
    status: "planned",
    milestone: 2,
    path: "assets/generated/map-tokyo-astral.png"
  },
  "banner-world": {
    status: "planned",
    milestone: 2,
    path: "assets/generated/banner-world.png"
  },
  "banner-chronicles": {
    status: "planned",
    milestone: 2,
    path: "assets/generated/banner-chronicles.png"
  },
  "banner-diary": {
    status: "planned",
    milestone: 2,
    path: "assets/generated/banner-diary.png"
  },
  "banner-creator": {
    status: "planned",
    milestone: 2,
    path: "assets/generated/banner-creator.png"
  }
} as const satisfies Readonly<Record<string, PlannedAsset>>;

export const ASSET_MANIFEST = {
  characters: CHARACTER_ART,
  references: CHARACTER_REFERENCES,
  chibis: CHARACTER_CHIBIS,
  sakikoAnimation: SAKIKO_CHIBI,
  rpgIcons: RPG_ICONS,
  rpgStages: RPG_STAGES,
  generatedScenes: GENERATED_SCENES,
} as const;

export function publicAssetUrl(path: PublicAssetPath, baseUrl = '/'): string {
  return `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}${path}`;
}

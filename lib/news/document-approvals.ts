import type { Attribution } from "../content-rights";

/** Reviewed 2026-10-22: only these exact selected texts may enter automatic processing.
 * A changed body needs a new review/hash; source permission is still checked at runtime.
 * Evidence: local docs/legal/document-acquisition-20261022.md and acquisition snapshots.
 */
export const DOCUMENT_APPROVALS: Readonly<Record<string, { textSha256: string; acquiredAt: string; attribution: Attribution }>> = {
  "google-ml-language-models": {
    "textSha256": "8e9025c49c8e5aea62809be058f585a7e954ca82161b84208ead4022528dffb9",
    "acquiredAt": "2026-10-21T08:56:14.483Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Introduction to Large Language Models",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-instances": {
    "textSha256": "10eaa71388c3325a136f457514afbd0613906888566454cf6a0873bd337c345d",
    "acquiredAt": "2026-10-21T08:56:17.667Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Compute Engine instances",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-storage-objects": {
    "textSha256": "e3494dd0ba6cfe530030df3d93e218f96cc461745d9ec71e338b983ea176c465",
    "acquiredAt": "2026-10-22T07:36:04.000Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About Cloud Storage objects",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "owasp-genai-prompt-injection": {
    "textSha256": "12c0561d2383c40a2a240387d03e84ce26cacb5f76688dc761e546a89ffb8b92",
    "acquiredAt": "2026-10-21T08:56:21.579Z",
    "attribution": {
      "author": "OWASP GenAI Security Project contributors",
      "originalTitle": "LLM01:2025 Prompt Injection",
      "licenseLabel": "원문 및 가공 본문·파생 학습 자료 CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "changes": "선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "OWASP and the OWASP logo are trademarks of the OWASP Foundation, Inc. Unless otherwise specified, all content on the site is Creative Commons Attribution-ShareAlike v4.0 and provided without warranty of service or accuracy. General Disclaimer: https://owasp.org/www-policy/operational/general-disclaimer.html — Copyright © 2025 OWASP Foundation, Inc. 번역·재작성 및 파생 학습 자료에도 CC BY-SA 4.0을 적용합니다."
    }
  },
  "owasp-genai-information-disclosure": {
    "textSha256": "52a0cc95a607088689fc474ea56cbf96eb45642272a40e0b0f5d934f3818d48a",
    "acquiredAt": "2026-10-21T08:56:22.481Z",
    "attribution": {
      "author": "OWASP GenAI Security Project contributors",
      "originalTitle": "LLM02:2025 Sensitive Information Disclosure",
      "licenseLabel": "원문 및 가공 본문·파생 학습 자료 CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "changes": "선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "OWASP and the OWASP logo are trademarks of the OWASP Foundation, Inc. Unless otherwise specified, all content on the site is Creative Commons Attribution-ShareAlike v4.0 and provided without warranty of service or accuracy. General Disclaimer: https://owasp.org/www-policy/operational/general-disclaimer.html — Copyright © 2025 OWASP Foundation, Inc. 번역·재작성 및 파생 학습 자료에도 CC BY-SA 4.0을 적용합니다."
    }
  },
  "owasp-authentication": {
    "textSha256": "0e1a03a77f31a7b338b7f676437c93c18b7eb543dcdf540eec28c5c6b6be7c32",
    "acquiredAt": "2026-10-21T08:56:23.541Z",
    "attribution": {
      "author": "Cheat Sheets Series Team",
      "originalTitle": "Authentication Cheat Sheet",
      "licenseLabel": "원문 및 가공 본문·파생 학습 자료 CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "changes": "선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Copyright - Cheat Sheets Series Team. This work is licensed under Creative Commons Attribution-ShareAlike 4.0 International. Preserve contributors and change notices; adaptations must retain the applicable ShareAlike license."
    }
  },
  "owasp-authorization": {
    "textSha256": "426134b595b0b0e7a3b04f8aa691078598450cbfb6de2c1166346b2533875d0c",
    "acquiredAt": "2026-10-21T08:56:24.059Z",
    "attribution": {
      "author": "Cheat Sheets Series Team",
      "originalTitle": "Authorization Cheat Sheet",
      "licenseLabel": "원문 및 가공 본문·파생 학습 자료 CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "changes": "선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Copyright - Cheat Sheets Series Team. This work is licensed under Creative Commons Attribution-ShareAlike 4.0 International. Preserve contributors and change notices; adaptations must retain the applicable ShareAlike license."
    }
  },
  "postgresql-querying": {
    "textSha256": "725825596e6e40efa2b0a53605874b512c841b2374e2598f93871cfe71ab3f48",
    "acquiredAt": "2026-10-21T08:56:26.391Z",
    "attribution": {
      "author": "PostgreSQL Global Development Group; The Regents of the University of California",
      "originalTitle": "Querying a Table",
      "licenseLabel": "PostgreSQL 문서 이용허락",
      "licenseUrl": "https://www.postgresql.org/docs/18/legalnotice.html",
      "changes": "선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Legal Notice PostgreSQL Database Management System (also known as Postgres, formerly known as Postgres95) Portions Copyright © 1996-2026, PostgreSQL Global Development Group Portions Copyright © 1994, The Regents of the University of California Permission to use, copy, modify, and distribute this software and its documentation for any purpose, without fee, and without a written agreement is hereby granted, provided that the above copyright notice and this paragraph and the following two paragraphs appear in all copies. IN NO EVENT SHALL THE UNIVERSITY OF CALIFORNIA BE LIABLE TO ANY PARTY FOR DIRECT, INDIRECT, SPECIAL, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, INCLUDING LOST PROFITS, ARISING OUT OF THE USE OF THIS SOFTWARE AND ITS DOCUMENTATION, EVEN IF THE UNIVERSITY OF CALIFORNIA HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGE. THE UNIVERSITY OF CALIFORNIA SPECIFICALLY DISCLAIMS ANY WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE. THE SOFTWARE PROVIDED HEREUNDER IS ON AN “AS-IS” BASIS, AND THE UNIVERSITY OF CALIFORNIA HAS NO OBLIGATIONS TO PROVIDE MAINTENANCE, SUPPORT, UPDATES, ENHANCEMENTS, OR MODIFICATIONS."
    }
  },
  "postgresql-indexes": {
    "textSha256": "d3e108009bfa9c1c883fc7680bc391c509cf3129a02aab7c14a4ad8fa139f5d7",
    "acquiredAt": "2026-10-21T08:56:26.980Z",
    "attribution": {
      "author": "PostgreSQL Global Development Group; The Regents of the University of California",
      "originalTitle": "Introduction to Indexes",
      "licenseLabel": "PostgreSQL 문서 이용허락",
      "licenseUrl": "https://www.postgresql.org/docs/18/legalnotice.html",
      "changes": "선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Legal Notice PostgreSQL Database Management System (also known as Postgres, formerly known as Postgres95) Portions Copyright © 1996-2026, PostgreSQL Global Development Group Portions Copyright © 1994, The Regents of the University of California Permission to use, copy, modify, and distribute this software and its documentation for any purpose, without fee, and without a written agreement is hereby granted, provided that the above copyright notice and this paragraph and the following two paragraphs appear in all copies. IN NO EVENT SHALL THE UNIVERSITY OF CALIFORNIA BE LIABLE TO ANY PARTY FOR DIRECT, INDIRECT, SPECIAL, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, INCLUDING LOST PROFITS, ARISING OUT OF THE USE OF THIS SOFTWARE AND ITS DOCUMENTATION, EVEN IF THE UNIVERSITY OF CALIFORNIA HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGE. THE UNIVERSITY OF CALIFORNIA SPECIFICALLY DISCLAIMS ANY WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE. THE SOFTWARE PROVIDED HEREUNDER IS ON AN “AS-IS” BASIS, AND THE UNIVERSITY OF CALIFORNIA HAS NO OBLIGATIONS TO PROVIDE MAINTENANCE, SUPPORT, UPDATES, ENHANCEMENTS, OR MODIFICATIONS."
    }
  },
  // 2026-11-18 batch (AI-assisted selection; evidence in local spike-out/document-batch-20261118).
  "google-cloud-compute-overview": {
    "textSha256": "342816d7b81511d248e0904d3c7a8977ede757f2a44bcb681373d97dd419f900",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Compute Engine overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-regions-zones-best-practices-compute-region-selection": {
    "textSha256": "10d1cba30a06209ccbd756672d6d56d10f1549d8f5ca70d7b20f578527b18447",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Best practices for Compute Engine region and zone selection",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-concepts-kubernetes-engine-overview": {
    "textSha256": "2f02b6004e0e58471996a4bc582d4e06bc2fbd0c32c3eb1628048616dfe64c2a",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "GKE overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-concepts-cluster-architecture": {
    "textSha256": "bfb277957d208306f4bdc827091b87eb039914551b5f30ce9fa99bb12e81441b",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "GKE cluster architecture",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-concepts-gke-and-cloud-run": {
    "textSha256": "c72d8b748edf8518154e6db5ae611e390707d506a94c314dd1fb964e524c2c1d",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "GKE and Cloud Run",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-run-about-instance-autoscaling": {
    "textSha256": "b1774589849efb96ffc6db3e78bb964b9285739cb7f7920ec605baf1dcddb661",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About instance autoscaling in Cloud Run services",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-run-about-concurrency": {
    "textSha256": "04030d20ab3e360709bb7ca857c31b9272e016ca5f94af0caab541fe43c360af",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Maximum concurrent requests for services",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-load-balancing-https-global-applb-failover-overview": {
    "textSha256": "87d5876a6ff69c39e47eae1062fde2551efae51157535c08d119948ddce2cde1",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Failover for global external Application Load Balancers",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-pubsub-overview": {
    "textSha256": "9184fe974c7bca750de00385644f282fa0eee56793501081fc15d83cd4c3b6fd",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "What is Pub/Sub?",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-storage-introduction": {
    "textSha256": "3884050927c37e6aaf3478e032417be3750db1d9d33dee6fdc8a82f2a1679a62",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cloud Storage overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-sql-introduction": {
    "textSha256": "60fb600e43a563fdf3d6b4374c440bd1b3e916aa8e5a5c9f2d94d4a8e7bfeeae",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cloud SQL overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-vpc-overview": {
    "textSha256": "691d2a218503fc7b1f0669f63410bde14eb971cbafd59d3927f97495832fa362",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Virtual Private Cloud (VPC) overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-iam-overview": {
    "textSha256": "e76083ea667364a9fde55e1eda082f1268dbd885975780dc5f54112b94ad06b9",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "IAM overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-iam-service-account-overview": {
    "textSha256": "f6cfdedd8c92c98e32b67fdcb2c59cb8bf3e66fec26b68773a7f7b7ee92914fd",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Service accounts overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-iam-best-practices-for-managing-service-account-keys": {
    "textSha256": "527df3ebce404306f5515d102806a566d6997fb761fd3f855abe7b5f8b6b4739",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Best practices for managing service account keys",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-iam-federated-identity-architectures": {
    "textSha256": "9d73a5bc83906820351c59ff36ba0242e411c5a09c4c8a195770dfc4cc560727",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Architecture patterns for identity federation",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kms-key-management-service": {
    "textSha256": "549469fd574b4dc00a1021b4024dce350e117aeb05fdaf717b050167bca289e2",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cloud Key Management Service overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kms-protection-levels": {
    "textSha256": "679a78e58ca04bb18df326e659378762b4f92a0652419370a14bd1756d5a2d4a",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Protection levels",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-secret-manager-overview": {
    "textSha256": "ce0c436bae4b7563b6b9ebda43916a78078769d70ae3739bb5804b36a571f639",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Secret Manager overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-secret-manager-best-practices": {
    "textSha256": "176c89950e2feedf3468a0812b734f9fe797ebd1eb5b5b8012e931eb65e70836",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Secret Manager best practices",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-armor-cloud-armor-overview": {
    "textSha256": "64577d982ad8264bfe8e8c9d6b9b0607c33a9bf46712a744d35531ec58aa9076",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cloud Armor overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-armor-rate-limiting-overview": {
    "textSha256": "b26b84238e706b694d589147c7273f224df31886ded2250d51cdf624c2871ac7",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Rate limiting overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-binary-authorization-overview": {
    "textSha256": "7206209ce7be1f6379d4ebf1fbbbadbb82f98913cec4d063a7fb8812346206e5",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Binary Authorization overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-vpc-service-controls-overview": {
    "textSha256": "0c2848300be1ee2220112f59a59dc6c267d565da16462e49a80987aa8464d349",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Overview of VPC Service Controls",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-dns-dns-overview": {
    "textSha256": "b803ab7ccea418055729137795513badf786be2e3c109048721f945c60e9f874",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "General DNS overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-dns-records-overview": {
    "textSha256": "5d1316d1d496a24967c8f01d30dc51803bfc683410dcba75d4f3e435b50f6ce2",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "DNS records overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-dns-zones-zones-overview": {
    "textSha256": "3f03e1355c1a78f7dd61e3ec6f3305b556175da06efebec579fa2a9b97bec2f1",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "DNS zones overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-cdn-overview": {
    "textSha256": "afe72b2fd4d37ac5f82c66b1558bb275d47e1ca4966b5a2f3f9b3e6486db191d",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cloud CDN overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-cdn-cache-invalidation-overview": {
    "textSha256": "83390ad7871a5f60dd75c7c1d31e9b82e2aa13a0f196532de2a4008c78cc3a2b",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cache invalidation overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-cdn-using-negative-caching": {
    "textSha256": "83afed44f0aebe791e5353893a8434aac10ae4b3d52d4374250bffa5d194e0d0",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Use negative caching",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-memorystore-redis-about-read-replicas": {
    "textSha256": "24735f05430a196f7b786b6c6967d4be884974ec4f70a1c61b5e9cd6832deea2",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About read replicas",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-memorystore-redis-about-manual-failover": {
    "textSha256": "b1d52ecccd3f2e86fc61de9f69ecb3b210b055a59cfd257b265637cd48ed9742",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About manual failover",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-memorystore-redis-about-rdb-snapshots": {
    "textSha256": "e8bd2768876fe2ab06a6a06998b7736836c5021f6dbbb70c06779fcaf89ad2c5",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About RDB snapshots",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-spanner-true-time-external-consistency": {
    "textSha256": "564b8cdb6b1bdc6b139303e7d80472bd35ca70582f4f7ab51ad1c09cf5f419eb",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Spanner: TrueTime and external consistency",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-spanner-foreign-keys-overview": {
    "textSha256": "9efca13c950c50537df567425c85d53e8e484a95fbf4fe9dc98b5d6c72fd07d1",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Foreign keys",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-pubsub-exactly-once-delivery": {
    "textSha256": "3a151db7a6ef4992f864a1550a3a11dfdd30b1597623823dde09da7024e8d3af",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Exactly-once delivery",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-models-capabilities-configure-safety-filters": {
    "textSha256": "597c9e85d88a356bb7f642689d863992b7565859b0eb1996be03edcb99102c64",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Safety and content filters",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-gemini-enterprise-agent-platform-models-responsible-ai": {
    "textSha256": "b66b2a897c4bc5a35e4611c4b30b83b9708f64ab48e0d5337f8c656a9c99dfde",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Responsible AI",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-security-command-center-ai-protection-overview": {
    "textSha256": "ee1b98d661bb806974197dc880d0699100c6e798195fffff3b94422b05767e0b",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "AI Protection overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-security-command-center-concepts-data-security-overview": {
    "textSha256": "cf69ab7adbc8f4c4a0fd90a4dab55a7aceb1872d0b31a96442bfcc7ba388314b",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Data and infrastructure security overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-security-command-center-security-command-center-overview": {
    "textSha256": "10554ee2ed63850bcf4f09a8789873bb3a25a6acba9fa734b578ba1430631939",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Security Command Center overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-sensitive-data-protection-best-practices-for-mitigating-data-risk": {
    "textSha256": "f1a0607fddfd4c49f909a7f7ef897ac792c60aa53010ff722d2fa480bb11d37e",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Recommended strategies for mitigating data risk",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-sensitive-data-protection-evaluate-data-risk-management-needs": {
    "textSha256": "1a52c9613bc019949b65afa9d483f2147973c08670de13e0ad6a8c65a9ebf921",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Evaluate your data risk management needs",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-sensitive-data-protection-learn-about-your-data": {
    "textSha256": "9338f4ef0042b4d06107dc126435b57551e3e5f8f8473827a0b2fe2de27ea1e5",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Learn about your data through discovery and inspection",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-sensitive-data-protection-sensitive-data-protection-overview": {
    "textSha256": "ad412ff4b664033784987deacd87ab5f6c847317623ac77641339ce936a884ad",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Sensitive Data Protection overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-llm-transformers": {
    "textSha256": "feffdea1ddf196c5065a392c1681283b6bd37184d69ee576a989fbade2296673",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "LLMs: What's a large language model?",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-llm-tuning": {
    "textSha256": "e9422b0c3504ac6d4d5d8755e6f95b4e6ad17ca224c03f1b4127fee4d45d7d09",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "LLMs: Fine-tuning, distillation, and prompt engineering",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-models-context-cache-context-cache-overview": {
    "textSha256": "52328c5a3d0a8e96585aa1916cb3451ddac3653cab9dc5cb03c7999574783782",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Context caching overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-gemini-enterprise-agent-platform-models-embeddings": {
    "textSha256": "8ed2c13f27ca598c539acd3a4b39e3a36740b1d2eeb09c793e155ec5ae93e544",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Embeddings APIs overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-models-prompts-introduction-prompt-design": {
    "textSha256": "583c709009616bccb8ebb620fa0cb945b88288cfa9477e2b6fa86e44846f0e32",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Introduction to prompting",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-gemini-enterprise-agent-platform-models-tuning": {
    "textSha256": "fc4b6879429b59b05120a36f24abc43d14c0830146f8d4fc731d2853e587c3c0",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Introduction to tuning",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-categorical-data": {
    "textSha256": "c39ecc61542084dd667ac6b29f508892633f7cec4519fd14ec4834db8aa070be",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Working with categorical data",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-numerical-data": {
    "textSha256": "355337d50597efa47676118fb396dee081c119fb6292f74fa37a8758e754abe1",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Working with numerical data",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-overfitting": {
    "textSha256": "17f0acd306de5f1ae7736fe17c25f6e34436948aa522e6db7e8b4c49f4f3cf47",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Datasets, generalization, and overfitting",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-linear-regression-loss": {
    "textSha256": "32cb1ce36cc70ea22dc9470b888992ba288c71b02ca5bdb12a4fb52f8540413b",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Linear regression: Loss",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-logistic-regression-loss-regularization": {
    "textSha256": "bf8df2c4c45b4fce513da918d20cea61a70fa9f1547b2f526735df94c52420e4",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Logistic regression: Loss and regularization",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-decision-forests": {
    "textSha256": "9a49345ce1e4b47a95df29c1117e7bc20eb8a8ed88af81c046cd5d6907b69d47",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Introduction",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-decision-forests-appropriate-data": {
    "textSha256": "0281f0e4dcbc7dfb96d4ab4ca69ff96490ba4d577522da5fe7e630361f8321fb",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Appropriate data for decision forests",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-clustering-kmeans-manual-similarity": {
    "textSha256": "6d0c00bae4d6ecc488f1de44c22d9db00ec78cb5230549b7fff5c597590595fe",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Manual similarity measure",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-clustering-dnn-clustering-supervised-similarity": {
    "textSha256": "b997eb37312de9ca3ca3f519d55fdea23a0c7a58b9818e03dceea7a4b25ad8cf",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Measuring similarity from embeddings",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-gan-loss": {
    "textSha256": "9936c1297bc7185cc34bd22e337910682491e41d62a688cbd810bd67307553af",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Loss Functions",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-problem-framing-problem": {
    "textSha256": "f442d23e8b5bf382501e61d1bf5e8c69d85da0ab8505738a8942ffaa692ca64c",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Understand the problem",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-problem-framing-implement-model": {
    "textSha256": "5edb9280a727a31787e54b6a69c78b10ceba39d7f46661390546d889591257b9",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Implementing a model",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-recommendation-collaborative-basics": {
    "textSha256": "531c0e6466dfd71baca5e3332f0f170879b7f0173abdd3f0cb631d2085877aa9",
    "acquiredAt": "2026-11-18T17:43:56.223Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Collaborative filtering",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-models-prompts-prompt-design-strategies": {
    "textSha256": "79e5838dc4d6f8e239b6a4eceb1ccb86765b657d8e33d6cf2ae490098363e3c9",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Overview of prompting strategies",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-models-prompts-system-instructions": {
    "textSha256": "1a19d262b08bcf1e7fd11890ed6e121bce3cfa4c551be86d7422044323095c9d",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Use system instructions",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-gemini-enterprise-agent-platform-models-long-context": {
    "textSha256": "7c07623627ab134ce9d02dd48b0f43dd30309ebcb948df62e4498d829ec928fe",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Long context",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-gemini-enterprise-agent-platform-models-evaluation-overview": {
    "textSha256": "203c732ef4f2ac0862be282be32b2484dea353a302abcd3ff8acba7ae1f4536a",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Gen AI evaluation service overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-gemini-enterprise-agent-platform-agents": {
    "textSha256": "2809f9b555333b10fb140d67ad084e69164ac2a7b0e03139056c83ee524b0211",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Agents overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-framework-security-use-ai-securely-and-responsibly": {
    "textSha256": "59156bca7f80a56968421ccd88a8a8148dc03a285309f05f37becae311cfa2d0",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Use AI securely and responsibly",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-framework-security-use-ai-for-security": {
    "textSha256": "a92e54b09a5f2eeb8d6c4c9d8e7997c96e43cdc35884136cf4c2145a3288ff12",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Use AI for security",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-fairness-types-of-bias": {
    "textSha256": "6c0c0414209b516fa4b357f7da42022589d7693fd30d4ae7d905797ba4cc8a84",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Fairness: Types of bias",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-fairness-identifying-bias": {
    "textSha256": "120369ba226cd0aaa58f66a38ca48859b17ebb99c67e864e380986e2e8bae4e8",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Fairness: Identifying bias",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-fairness-mitigating-bias": {
    "textSha256": "86e1380d227a8b5dcd3721c0c552a4f58e7821767d7abcda27d70b1542f42e26",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Fairness: Mitigating bias",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-automl-benefits-limitations": {
    "textSha256": "8d2c6bc2220a5bf2e91f6c613eaa7cac75727b1f9317f05660872d16ab291ab3",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "AutoML: Benefits and limitations",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-automl-getting-started": {
    "textSha256": "c88aabe1cbf13ce4ded361ba37cd2daf944b997ded4a908519caf37e19ebccf1",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "AutoML: Getting started",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-classification-accuracy-precision-recall": {
    "textSha256": "6eab58376a0eb23e6618ae09f440e64bd9bc2d50e44b357dabb3613426088f17",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Classification: Accuracy, recall, precision, and related metrics",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-classification-thresholding": {
    "textSha256": "cff2e8d68fd6e77f7274d2c8c82715ef56e1992827128a78c8319fdf59afeaa4",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Thresholds and the confusion matrix",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-overfitting-regularization": {
    "textSha256": "a748ca983d8f8898964e46143cae1dc5056fab356ec7e5a217893f9bb499ca57",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Overfitting: L2 regularization",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-production-ml-systems-deployment-testing": {
    "textSha256": "3d687d19ed32eba8fcdc924214a53e9c46ae09f809b5468cddb1a3cbe3fa1bb8",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Production ML systems: Deployment testing",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-production-ml-systems-monitoring": {
    "textSha256": "e6000b4843d1bbc88073a45a40356a4816e174bdc4a16e0a4c65531316ecb528",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Production ML systems: Monitoring pipelines",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-production-ml-systems-questions": {
    "textSha256": "4ce3e1c716062ccbbb746dfa5e591c139cd02960bace22717fee3a1b24a8536e",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Production ML systems: Questions to ask",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-crash-course-production-ml-systems-transforming-data": {
    "textSha256": "33749da10de20174761b21c9ebea45ee1b458fc71fb99d2639ce335f61825f1b",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Production ML systems: When to transform data?",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-managing-ml-projects-feasibility": {
    "textSha256": "2e222894fc8d2571a038b72d826c87e78d77fdd904ec60d9a0bec36a72dc74a6",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Feasibility",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-managing-ml-projects-production": {
    "textSha256": "338022589bf5416d868fbff0d490802eb77917a2ce418e0984d6dc0c7c8bf34e",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Productionization",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-ml-recommendation-collaborative-summary": {
    "textSha256": "b5fe350c30afa1cb6a9c6218c84767d0476bfb53b71176caf1c8633fe2e1b64a",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Collaborative filtering advantages & disadvantages",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-framework-security-shared-responsibility-shared-fate": {
    "textSha256": "2f7a923e1c8ecca9458920982a763dbd62b2b331ce00978c778bfb40fa182fd5",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Shared responsibilities and shared fate on Google Cloud",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-framework-security-implement-security-by-design": {
    "textSha256": "db8866cd4b6cc77ff2d977c53c8b4bf22ffe9bdae8e7e4c28e6f40f1b8169adc",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Implement security by design",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-framework-security-implement-zero-trust": {
    "textSha256": "c3911f83e20a2efbd1a779f0e2352e16cc3898e7f01940c12c503c1fd838fe85",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Implement zero trust",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-framework-security-implement-shift-left-security": {
    "textSha256": "c68c09d7130619804a1d19aaf2dbacf8e1c4d27c682a1322d70d0b0c2ee7232f",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Implement shift-left security",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-framework-security-meet-regulatory-compliance-and-privacy-needs": {
    "textSha256": "f24bbf566c4163ffe205907be05db19b3dc19853dd1d3445278125bc3aeacb06",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Meet regulatory, compliance, and privacy needs",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-armor-best-practices": {
    "textSha256": "66521c4308ca146751d13bccb73108acefbdb3863c094092eabf6a439bea780e",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Best practices for Cloud Armor",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-armor-managed-rules-overview": {
    "textSha256": "83d8c3b17195e3308621a940095278c2d7711f35ae160a8181a2d99a0d524540",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Managed rules overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-iam-workload-identities": {
    "textSha256": "05b3abdf5355285de3fa362645ade1eab387f1dc53788ee487de1263d22f4d9e",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Identities for workloads",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-iam-best-practices-for-using-service-accounts-in-deployment-pipelin": {
    "textSha256": "5631b291ff8e340f48e4ad9136480b3c07a0b131f70b0bf2aef53c9d6dd87283",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Best practices for using service accounts in pipelines",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kms-data-integrity-guidelines": {
    "textSha256": "e006d920e93c6214049f229f6dcfe5dd083374524ec6cf556395fcbca0c6723d",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Verifying end-to-end data integrity",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-secret-manager-rotation-recommendations": {
    "textSha256": "20fb0a9b7ba0dff71fb23c7a7514078985d935fd426139a9dd293493d587b3dc",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About rotation schedules",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-iap-concepts-overview": {
    "textSha256": "01443e4a862da3eece6a45e1ccbed68d127b1852153bdf7b05e634d41330773d",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Identity-Aware Proxy overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-certificate-manager-overview": {
    "textSha256": "9acb800f90f97eee83ec6dea1436e80ccf926734b0b77b4908cd6496e7302945",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Certificate Manager overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-about-infrastructure-flexibility": {
    "textSha256": "d374df4f5ea0530519f994b1c18ae0bc86bb199eab9e52e6c6f771dc6659993c",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Optimize compute provisioning",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-choose-compute-deployment-option": {
    "textSha256": "8070d03a080784702c039ed1ac0785ba2c36484b3d964bf1fd32b7beb2fdc04c",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Choose a Compute Engine deployment strategy for your workload",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-gpus-overview": {
    "textSha256": "ee8513b04c4738d1976af5e7f04a979ad0dfc9ae85890fa2aa1b701b9ae9f1e3",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About GPUs on Google Cloud",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-tpus-overview": {
    "textSha256": "422bcd2d0c249d8e907740138f955772e0700a475265a744de3ceb5aceab0067",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About TPUs on Google Cloud",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-instances-about-vm-tenancy": {
    "textSha256": "49a5eaaf980060b8bc1904c838457c8dff12bbc2e968078855ad8b6c9ca3be8a",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About VM tenancy",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-compute-networking-network-overview": {
    "textSha256": "6c25c20c1803dc84721f6a0273570e5e31807e3e36d685836500ec5c0d569947",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Networking overview for compute instances",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-run-container-contract": {
    "textSha256": "adcccc2c28e500b87087a25fbd88281e1c0008b26c6bad6c97c10ac2d183908e",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Container runtime contract",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-run-deployment-options-for-services": {
    "textSha256": "c833e8b431ca40b74bc8f95c5fe870ac9f75452b4b8bc7ac2639f914fe8c3a2d",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Deployment options for Cloud Run services",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-storage-buckets": {
    "textSha256": "0b28a0bfde2537804d944beea421363e959c42d02854c2692efe1f52eb24ad31",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About Cloud Storage buckets",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-vpc-about-peering-connections": {
    "textSha256": "533ff91d9c1e734da69c13e064241c028dbcc3f9d219c5e081ac6f6aa699ea56",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About peering connections",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-vpc-multiple-interfaces-concepts": {
    "textSha256": "c7fe8c592f8f2c6fe25f323400bf5cc562365b617ab45b1405345f970faa3904",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Multiple network interfaces",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-vpc-private-service-connect-security": {
    "textSha256": "42b6556b43b9cd0d0dcef2640c0950bc0e1f260387f79367bf1e3e42a197295a",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Private Service Connect security",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-cdn-best-practices": {
    "textSha256": "68582699b0eca1d106537050bafbd084fc858d2652b42a7bb234fa67c364ccc2",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Content delivery best practices",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-cdn-web-security-best-practices": {
    "textSha256": "274dc96470e8038bd37016b580edae91f558d4fbd729a9db59a911240d682530",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Web security best practices",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-dns-routing-policies-overview": {
    "textSha256": "e71d7eb97ba257103b10e1921f8cd7ed434da8ff3365a9db72dc26c93078c1ba",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "DNS routing policies and health checks",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-dns-policies-overview": {
    "textSha256": "f5c38a5c563748ef6f3dcfbbacf5838dbc3e9b8472e3db9978c1dbc82afe0d1d",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "DNS policies overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-load-balancing-https-http-load-balancing-best-practices": {
    "textSha256": "3e59ba63ea6e46c898c056709eba591ad6504e8b8933b638398e160c9d972ab5",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "External Application Load Balancer best practices",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-load-balancing-backend-service-load-testing": {
    "textSha256": "66a6c2a5b721ac8e0b1b603ecd798c9e4b7e78bfef7650f0092ea74fe31605f7",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Guidelines for load testing backend services with Application Load Balancers",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-load-balancing-tutorials-about-capacity-optimization-with-global-lb": {
    "textSha256": "ac0a5e7cd47e41c57d15c3a212f14c8d23facbe863f285183021ccddd0b680d3",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Application capacity optimizations with global load balancing",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-memorystore-redis-about-scaling-instances": {
    "textSha256": "ebffec15e829159114f66d7aeed4e44abf712e71b7bf0df38b1897bd5c59aecc",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About scaling instances",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-spanner-replication": {
    "textSha256": "9b18aac1974640f7053b2af790e55504af7209ef4957a4ed68a0436880af548f",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Replication",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-spanner-geo-partitioning": {
    "textSha256": "6ca7762ac3ec348b521d627c2f7747c52db45826396cbee39be91ebb1df6ba9d",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Geo-partitioning overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-spanner-autoscaling-overview": {
    "textSha256": "3b3d64517be56113f56cba6aca22254e6a8e4f9dfae2b502f390ac6e12acdb43",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Autoscaling overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-spanner-tiered-storage": {
    "textSha256": "0afdacd40eb2dcfa65494f7c5d5cb9cdfb342cc2d5dfe272483d906d96e0d267",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Tiered storage overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-architecture-framework-reliability": {
    "textSha256": "3613ea7a1250894e4e4ea83bb14ff9d89c7ec037d55e8895086f341bd9d84f7b",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Well-Architected Framework: Reliability pillar",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-learn-containers": {
    "textSha256": "6c3d762bb54b63fe78fada972d79e76f9e6cbdda237071d576e3d8b10303789b",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Introducing containers",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-concepts-choose-cluster-mode": {
    "textSha256": "8ffb05077ef4734c69383c1ddb81c9a33bf6c4f72caf56361b11fe8429afe640",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About GKE modes of operation",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-concepts-cluster-autoscaler": {
    "textSha256": "896aceac60e392db5be6e4f044641beb5e05f64892110f81a2fda37936ff95db",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "About GKE cluster autoscaling",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-get-started-cluster-lifecycle": {
    "textSha256": "35ca906543bf22dbfbef89e3063b48b51d9d2a453f295a117d7a6c5c2a666720",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cluster lifecycle",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-kubernetes-engine-concepts-security-overview": {
    "textSha256": "e7dd6e961c2d949dc60013c086eddcab509d5bf77749b372b757c24a37558cf8",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "GKE security overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-build-overview": {
    "textSha256": "ae72e0e664f30f8faed3f8098b1eaec97624462c7e3df897138b3a46d52dad46",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Overview of Cloud Build",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-artifact-registry-overview": {
    "textSha256": "d03789e42d0690712e72acad27c50fa4153ffce6920770b03b474038e6a76b7d",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Artifact Registry overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-deploy-overview": {
    "textSha256": "15a27c7b58f2032beccd186ff0d67a1640dd5bbe034dddfc622a3a75be7318a7",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Overview of Cloud Deploy",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-deploy-deployment-strategies": {
    "textSha256": "6c00c281260f5cffc4af82afb4f046036f7fa5f54b665e0b9f66e7f6fd742c90",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Use a deployment strategy",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-logging-overview": {
    "textSha256": "e23bc2c0e4914d81b74815219ab63503cbcff1144626974e757801d68e761c68",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cloud Logging overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-logging-structured-logging": {
    "textSha256": "a2b22becef5ad33669915817a5ac7f99ca4ae70229056887a46f0f32a1b647e2",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Structured logging",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-monitoring-monitoring-overview": {
    "textSha256": "922047e2cc5cde2d6b1f29832fd157fa4009bc24d8785d68f76ad1763a84b505",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Cloud Monitoring overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-stackdriver-solutions-slo-monitoring": {
    "textSha256": "fcab2f987ebdfdd2482723b86d07be660bedb3781e41bccfdf4a6b20e3e3ffac",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Concepts in service monitoring",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-bigquery-introduction": {
    "textSha256": "b265b85b8eaa13086b3e151e4326d79cef7e5a1b535e4651886b6dc555ec5864",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "BigQuery overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-bigquery-storage-overview": {
    "textSha256": "89e4524a639d91bc45c1fb4a0961ad2dfeb2281edc3806117b0145da4b355a3b",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Overview of BigQuery storage",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-bigquery-partitioned-tables": {
    "textSha256": "1b6c5f9a21207dd367f3d292b79371d355d5613c4c34ab6b1e0d91364000e58f",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Introduction to partitioned tables",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-bigquery-clustered-tables": {
    "textSha256": "9b0d3960d9da8c4513a846d98c569b0d8747672bfde71f5fcd8ff3d9ebd8818a",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Introduction to clustered tables",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-dataflow-overview": {
    "textSha256": "11fbe8f4b3493eb32169f88e678c157754ba9342499f04183473c63aa9b9de56",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Dataflow overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-dataflow-concepts-beam-programming-model": {
    "textSha256": "94ebc4abfad425d62e38f073225ca65206cb6f101cac3cb7f69427bab802a78b",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Programming model for Apache Beam",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-bigtable-overview": {
    "textSha256": "4d047283f93521ae83bf90e4aead94c8cf29472e0b63e2c300fcdf894eaf5b50",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Bigtable overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-spanner-schema-design": {
    "textSha256": "7923a22da529f78a7ac62a841cfb6cf4b5808b4d1c96bdfe2fae1d53d9628286",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Schema design best practices",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-datastream-overview": {
    "textSha256": "39b300d8ef230e486e63d55f4340d4fc799fe6ac88e345e7847c60d646289f53",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Datastream overview",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-datastream-behavior-overview": {
    "textSha256": "cd9dd9b21f8b44bbe06a8850721f9e100dbe71fe235e1e9caad094c6af0aeebc",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Key concepts and features",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-managed-spark-overview-key-concepts": {
    "textSha256": "7ed454f345dc99f63a20f9f57b1ed3462cae19cb47508751d282e5d652c20de8",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Managed Service for Apache Spark key concepts",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
  "google-cloud-managed-spark-concepts-serverless-spark-compare": {
    "textSha256": "6e65760e4849353af4ffdb60cb0136cdb82478b47c0bc8f9a0ade443eedca9d1",
    "acquiredAt": "2026-11-30T13:51:05.487Z",
    "attribution": {
      "author": "Google",
      "originalTitle": "Compare Managed Service for Apache Spark serverless and cluster deployments",
      "licenseLabel": "원문 CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Google이 제공한 원문을 바탕으로 수정했습니다. 선정한 절을 한국어로 번역·요약하고 난이도별 설명, 용어 풀이와 학습용 퀴즈를 추가했습니다. 원문 이미지·영상은 제공하지 않습니다.",
      "notices": "Except as otherwise noted, page content is licensed under Creative Commons Attribution 4.0 and code samples under Apache 2.0. Preserve Google attribution and site policy link. 원문 미디어는 포함하지 않습니다. Google 사이트 정책: https://developers.google.com/terms/site-policies"
    }
  },
};

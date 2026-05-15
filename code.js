// Figma 플러그인 메인 코드 (Figma 안에서 실행됨)
// UI(ui.html)와 메시지를 주고받으며 실제 도면을 조작합니다.

figma.showUI(__html__, { width: 360, height: 600 });

// 선택된 프레임 가져오기 (Frame/Component/Instance/Group 허용)
function getSelectedFrame() {
  const selection = figma.currentPage.selection;
  if (selection.length === 0) return null;
  const node = selection[0];
  if (
    node.type === 'FRAME' ||
    node.type === 'COMPONENT' ||
    node.type === 'INSTANCE' ||
    node.type === 'GROUP'
  ) {
    return node;
  }
  return null;
}

// 노드 트리를 재귀적으로 탐색하여 모든 TEXT 노드를 찾음
function findTextNodes(node, results) {
  if (!results) results = [];
  if (node.type === 'TEXT') {
    results.push(node);
  }
  if ('children' in node) {
    for (const child of node.children) {
      findTextNodes(child, results);
    }
  }
  return results;
}

// 텍스트 노드의 모든 폰트를 비동기 로딩 (텍스트 변경 전 필수)
async function loadFontsForText(textNode) {
  const fonts = textNode.getRangeAllFontNames(0, textNode.characters.length);
  await Promise.all(fonts.map((font) => figma.loadFontAsync(font)));
}

figma.ui.onmessage = async (msg) => {
  // 1) 텍스트 컴포넌트 식별 요청
  if (msg.type === 'identify-components') {
    const frame = getSelectedFrame();
    if (!frame) {
      figma.ui.postMessage({
        type: 'error',
        message: '광고 프레임을 먼저 선택해주세요.',
      });
      return;
    }
    const textNodes = findTextNodes(frame);
    const components = textNodes.map((n) => ({
      id: n.id,
      name: n.name,
      characters: n.characters,
    }));
    figma.ui.postMessage({ type: 'components-found', components });
    return;
  }

  // 2) 변형 프레임 생성 요청
  if (msg.type === 'generate-variants') {
    const frame = getSelectedFrame();
    if (!frame) {
      figma.ui.postMessage({
        type: 'error',
        message: '광고 프레임을 먼저 선택해주세요.',
      });
      return;
    }

    const selectedIds = msg.selectedIds || [];
    const variants = msg.variants || [];

    if (selectedIds.length === 0) {
      figma.ui.postMessage({
        type: 'error',
        message: '바꿀 텍스트를 하나 이상 체크해주세요.',
      });
      return;
    }
    if (variants.length === 0) {
      figma.ui.postMessage({
        type: 'error',
        message: '변형 카피를 입력해주세요.',
      });
      return;
    }

    const gap = 100; // 프레임 사이 간격(px)
    const originalTextNodes = findTextNodes(frame);
    const createdFrames = [];

    try {
      for (let i = 0; i < variants.length; i++) {
        const variantText = variants[i];
        const clone = frame.clone();

        // 원본 오른쪽에 가로로 배치
        clone.x = frame.x + (frame.width + gap) * (i + 1);
        clone.y = frame.y;
        clone.name = frame.name + ' - Variant ' + (i + 1);

        // 복제본의 텍스트 노드 순서가 원본과 같으므로 인덱스로 매칭
        const cloneTextNodes = findTextNodes(clone);
        for (let j = 0; j < originalTextNodes.length; j++) {
          if (selectedIds.indexOf(originalTextNodes[j].id) !== -1) {
            const target = cloneTextNodes[j];
            if (target) {
              await loadFontsForText(target);
              target.characters = variantText;
            }
          }
        }

        // 복제본을 원본과 같은 부모에 배치
        if (frame.parent) {
          frame.parent.appendChild(clone);
        }

        createdFrames.push(clone);
      }

      // 새로 만든 프레임들을 선택하고 화면에 맞춰 보여줌
      figma.currentPage.selection = createdFrames;
      figma.viewport.scrollAndZoomIntoView([frame].concat(createdFrames));

      figma.ui.postMessage({
        type: 'generation-complete',
        count: createdFrames.length,
      });
    } catch (err) {
      figma.ui.postMessage({
        type: 'error',
        message: '생성 중 오류: ' + (err && err.message ? err.message : String(err)),
      });
    }
    return;
  }
};

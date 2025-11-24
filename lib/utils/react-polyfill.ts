// Polyfill for findDOMNode to support react-quill with React 19
// This is a workaround until react-quill is updated to remove findDOMNode usage
// This must be loaded before react-quill is imported

import * as ReactDOM from 'react-dom';

// Only patch if findDOMNode doesn't exist (React 19)
if (typeof window !== 'undefined' && ReactDOM && typeof (ReactDOM as any).findDOMNode === 'undefined') {
  (ReactDOM as any).findDOMNode = function (instance: any): Element | Text | null {
    if (instance == null) {
      return null;
    }

    // If it's already a DOM element, return it
    if (instance instanceof Element || instance instanceof Text) {
      return instance;
    }

    // If it has a current property (ref object), use it
    if (instance && typeof instance === 'object' && instance.current) {
      const current = instance.current;
      if (current instanceof Element || current instanceof Text) {
        return current;
      }
      // If current is a component instance, try to get its DOM node
      if (current && typeof current === 'object') {
        // Try to access the component's DOM node through various means
        const fiberNode = (current as any)._reactInternalFiber || 
                        (current as any).__reactInternalInstance ||
                        (current as any)._reactInternalInstance;
        
        if (fiberNode) {
          let node = fiberNode;
          // Traverse up the fiber tree to find a host component
          while (node && !(node.stateNode instanceof Element)) {
            node = node.return || node._owner;
          }
          if (node && node.stateNode instanceof Element) {
            return node.stateNode;
          }
        }
      }
    }

    // If it's a component instance with fiber
    if (instance && typeof instance === 'object') {
      const fiberNode = (instance as any)._reactInternalFiber || 
                       (instance as any).__reactInternalInstance ||
                       (instance as any)._reactInternalInstance;
      
      if (fiberNode) {
        let node = fiberNode;
        while (node && !(node.stateNode instanceof Element)) {
          node = node.return || node._owner;
        }
        if (node && node.stateNode instanceof Element) {
          return node.stateNode;
        }
      }
    }

    return null;
  };
}

// Ensure this module runs the polyfill code
export {};


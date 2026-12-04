    function paintKompulir() {
      const frame = document.getElementById("kompulirFrame");
      if (!frame) return;
      if (!frame.getAttribute("src")) frame.src = "/kompulir/";
    }

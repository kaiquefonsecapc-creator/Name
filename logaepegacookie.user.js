// ==UserScript==
// @name         Gerenciador de Sessão Pro - Inteligente
// @namespace    http://tampermonkey.net/
// @version      1.6
// @description  Botão na tela de login e ícone de chave dentro do painel
// @author       Kaique
// @match        https://*.painelr.top/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    function injetarLogica() {
        const path = window.location.pathname;

        // --- LÓGICA PARA TELA DE LOGIN ---
        if (path.includes('/login') || document.querySelector('form[action*="login"]')) {
            const form = document.querySelector('form');
            if (form && !document.getElementById('btn-login-direto')) {
                const loginBtn = document.createElement('button');
                loginBtn.id = 'btn-login-direto';
                loginBtn.type = 'button';
                loginBtn.innerHTML = '🚀 ENTRAR DIRETO (SESSÃO)';
                loginBtn.style = 'margin-top:15px; width:100%; padding:12px; background:#f06548; color:white; border:none; border-radius:5px; cursor:pointer; font-weight:bold; box-shadow: 0px 4px 6px rgba(0,0,0,0.1);';

                loginBtn.onclick = function() {
                    const novaSessao = prompt("COLE O PHPSESSID AQUI:");
                    if (novaSessao && novaSessao.length > 5) {
                        aplicarSessao(novaSessao);
                    }
                };
                form.appendChild(loginBtn);
            }
        }

        // --- LÓGICA PARA DENTRO DO PAINEL (ÍCONE DE CHAVE) ---
        const topbarRight = document.querySelector('.navbar-header .d-flex.align-items-center');
        if (topbarRight && !document.getElementById('btn-session-manager')) {
            const container = document.createElement('div');
            container.className = 'ms-1 header-item';
            container.id = 'btn-session-manager';
            container.innerHTML = `
                <button type="button" id="inner-session-btn" class="btn btn-icon btn-topbar btn-ghost-dark rounded-circle">
                    <i class="bi bi-key fs-22"></i>
                </button>
            `;
            topbarRight.prepend(container);

            const btnElement = document.getElementById('inner-session-btn');

            // Clique normal: Copia
            btnElement.onclick = function() {
                const match = document.cookie.match(/PHPSESSID=([^;]+)/);
                if (match) {
                    const sid = match[1];
                    navigator.clipboard.writeText(sid).then(() => {
                        const icon = this.querySelector('i');
                        icon.className = 'bi bi-check-circle-fill fs-22 text-success';
                        setTimeout(() => { icon.className = 'bi bi-key fs-22'; }, 2000);
                    }).catch(() => prompt("Copie a sessão:", sid));
                }
            };

            // Clique direito ou seguro: Injeta
            btnElement.oncontextmenu = function(e) {
                e.preventDefault();
                const novaSessao = prompt("INJETAR NOVA SESSÃO:");
                if (novaSessao) aplicarSessao(novaSessao);
            };
        }
    }

    function aplicarSessao(id) {
        const dominio = window.location.hostname;
        document.cookie = "PHPSESSID=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = `PHPSESSID=${id}; path=/; domain=${dominio}; Secure`;
        document.cookie = `PHPSESSID=${id}; path=/; Secure`;
        window.location.href = "/dashboard";
    }

    setInterval(injetarLogica, 1000);
})();
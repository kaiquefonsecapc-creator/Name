// ==UserScript==
// @name         Nova Era - Reset & WhatsApp Full (Texto)
// @namespace    http://tampermonkey.net/
// @version      7.0
// @description  Captura usuário, senha e o telefone para incluir no texto da mensagem
// @author       Gemini
// @match        https://novaera.painelr.top/users/new/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const SENHA_PADRAO = "L112233@i";
    const LINK_PAINEL = "https://novaera.painelr.top";

    function getPhoneFromField() {
        // Pega o DDI (+55) e o número digitado para formatar no texto
        const ddi = document.querySelector('.iti__selected-dial-code')?.innerText || "";
        const phoneNum = document.querySelector('input[name="phone"]')?.value || "Não informado";
        return `${ddi} ${phoneNum}`.trim();
    }

    function injectButtons() {
        const blockLabel = document.querySelector('label[for="customSwitchsizelg2"]');

        if (blockLabel && !document.getElementById('btn-reset-password-manual')) {

            // --- BOTÃO 1: RESETAR E SALVAR ---
            let btnReset = document.createElement('button');
            btnReset.id = 'btn-reset-password-manual';
            btnReset.type = 'button';
            btnReset.className = 'btn btn-danger btn-sm';
            btnReset.style.marginLeft = '15px';
            btnReset.style.verticalAlign = 'middle';
            btnReset.innerHTML = '<i class="bi bi-shield-lock"></i> RESETAR AGORA';

            // --- BOTÃO 2: APENAS WHATSAPP ---
            let btnZapOnly = document.createElement('button');
            btnZapOnly.id = 'btn-zap-only';
            btnZapOnly.type = 'button';
            btnZapOnly.className = 'btn btn-success btn-sm';
            btnZapOnly.style.marginLeft = '10px';
            btnZapOnly.style.verticalAlign = 'middle';
            btnZapOnly.style.backgroundColor = '#25d366';
            btnZapOnly.style.borderColor = '#25d366';
            btnZapOnly.innerHTML = '<i class="bi bi-whatsapp"></i> ENVIAR ZAP';

            const container = blockLabel.parentElement;
            container.appendChild(btnReset);
            container.appendChild(btnZapOnly);

            // Ação Reset
            btnReset.onclick = function() {
                let user = document.querySelector('input[name="username"]').value;
                let passInput = document.querySelector('input[name="password"]');
                let saveBtn = document.querySelector('button[type="submit"]');

                if (passInput && saveBtn) {
                    passInput.value = SENHA_PADRAO;
                    btnReset.innerHTML = "SALVANDO...";
                    btnReset.disabled = true;
                    saveBtn.click();

                    const checkSaveSuccess = () => {
                        let loader = document.querySelector('.ajax_load');
                        if (loader && loader.style.display === 'none') {
                            showZapModal(user);
                            btnReset.innerHTML = '<i class="bi bi-shield-lock"></i> RESETAR AGORA';
                            btnReset.disabled = false;
                        } else {
                            setTimeout(checkSaveSuccess, 500);
                        }
                    };
                    checkSaveSuccess();
                }
            };

            // Ação Apenas WhatsApp
            btnZapOnly.onclick = function() {
                let user = document.querySelector('input[name="username"]').value;
                let phone = getPhoneFromField();

                if (!user) {
                    alert("Por favor, digite o usuário!");
                    return;
                }

                const msg = `🚀 *Painel*\n\nDados de Acesso ao Painel:\n\n🔗 *Link:* ${LINK_PAINEL}\n👤 *Usuário:* ${user}\n🔑 *Senha:* ${SENHA_PADRAO}\n📱 *WhatsApp:* ${phone}`;
                const zapUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
                window.open(zapUrl, '_blank');
            };
        }
    }

    function showZapModal(user) {
        if (document.getElementById('modal-zap-reset')) return;

        let phone = getPhoneFromField();
        const msg = `🚀 *Acesso Painel Nova Era*\n\nSeu acesso foi atualizado:\n\n🔗 *Link:* ${LINK_PAINEL}\n👤 *Usuário:* ${user}\n🔑 *Senha:* ${SENHA_PADRAO}\n📱 *WhatsApp:* ${phone}`;
        const zapUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;

        let modal = document.createElement('div');
        modal.id = 'modal-zap-reset';
        modal.style = "position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); z-index:10000; background:#16191c; padding:30px; border-radius:15px; border:2px solid #25d366; text-align:center; box-shadow: 0 0 30px rgba(0,0,0,1); min-width:320px; font-family: sans-serif;";
        modal.innerHTML = `
            <div style="font-size: 40px; margin-bottom: 10px;">✅</div>
            <h3 style="color:white; margin-bottom:10px; margin-top:0;">Senha Alterada!</h3>
            <p style="color:#adb5bd; margin-bottom:20px;">Nova senha para: <b style="color:#25d366; font-size:18px;">${user}</b></p>
            <a href="${zapUrl}" target="_blank" style="background:#25D366; color:white; padding:15px 20px; border-radius:8px; text-decoration:none; display:block; font-weight:bold; font-size:15px;">
                <i class="ri-whatsapp-line"></i> ENVIAR NO WHATSAPP
            </a>
            <button id="close_zap" style="background:none; border:none; color:#ff6b6b; margin-top:20px; cursor:pointer; font-weight:bold;">[ FECHAR ]</button>
        `;
        document.body.appendChild(modal);
        document.getElementById('close_zap').onclick = () => modal.remove();
    }

    setTimeout(injectButtons, 1000);
})();

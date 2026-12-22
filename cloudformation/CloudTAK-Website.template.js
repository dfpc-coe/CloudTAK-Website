import cf from '@openaddresses/cloudfriend';

const TTL = '300';

const GitHubPages = {
    A: ['185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153'],
    AAAA: ['2606:50c0:8000::153', '2606:50c0:8001::153', '2606:50c0:8002::153', '2606:50c0:8003::153']
};

const PagesHosts = {
    Apex: 'cloudtak.io.',
    Api: 'api.cloudtak.io.',
    Docs: 'docs.cloudtak.io.',
    MbtilesOffline: 'mbtiles-offline.cloudtak.io.',
    NodeCot: 'node-cot.cloudtak.io.',
    NodeTak: 'node-tak.cloudtak.io.',
    Plugins: 'plugins.cloudtak.io.',
    Whitepapers: 'whitepapers.cloudtak.io.'
};

function record(Name, Type, ResourceRecords) {
    return {
        Type: 'AWS::Route53::RecordSet',
        DeletionPolicy: 'Retain',
        UpdateReplacePolicy: 'Retain',
        Properties: {
            HostedZoneId: cf.ref('Zone'),
            Name,
            Type,
            TTL,
            ResourceRecords
        }
    };
}

const Resources = {
    Zone: {
        Type: 'AWS::Route53::HostedZone',
        DeletionPolicy: 'Retain',
        UpdateReplacePolicy: 'Retain',
        Properties: {
            Name: 'cloudtak.io.',
            HostedZoneConfig: {
                Comment: 'HostedZone created by Route53 Registrar'
            }
        }
    },
    ApexMX: record('cloudtak.io.', 'MX', [
        '1 SMTP.GOOGLE.COM'
    ]),
    ApexTXT: record('cloudtak.io.', 'TXT', [
        '"v=spf1 include:_spf.google.com ~all"',
        '"google-site-verification=T8AIVYTonh2AEzVWstFrkEQiH0DntlDUtyarmKVIRKk"',
        '"google-site-verification=bg8WslKuzktajHNhLUFRCKGpKPiVJpmNERK0iIH39xI"'
    ]),
    GoogleDkimTXT: record('google._domainkey.cloudtak.io.', 'TXT', [
        '"v=DKIM1;k=rsa;" "p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAyKJcWytsmC/KAZpgbM10uITXe5Xp5N8nvyBq/3p+oAqoN3DWhFnka/FZQoDBWIFfp33tQOM/NX2eLvXS1p8LxAUX8JPpl4R92tx0TPx2kSysdj+rGV5yVfWcd1CjvxL7wIk/" "Nha+kqljY5kDkbuGLaZumedHTYtjOEJnsBLeH4eA4wHJ+I3JI6IAVjQsYW6sQf+3hHTQK6IAjaz6hn/PUqDasnunUfhRGlynWSYqGd2ylGoVn4viu/2h2v+LHUQ54tBco4iz1N6zaLJdMand+xBZ/XRofwmgZNaujxU/cB/J+hKjnLR69Ve7QCaNJOX0hNY8WAMeeQoVl1CE3efsDwIDAQAB"'
    ]),
    GoogleVerifyCNAME: record('f53n4oxegj3v.cloudtak.io.', 'CNAME', [
        'gv-zpz57py2jxuvld.dv.googlehosted.com'
    ]),
    FilesA: record('files.cloudtak.io.', 'A', [
        '216.237.250.29'
    ])
};

for (const [id, name] of Object.entries(PagesHosts)) {
    for (const type of Object.keys(GitHubPages)) {
        Resources[`${id}${type}`] = record(name, type, GitHubPages[type]);
    }
}

export default {
    Description: 'DNS for cloudtak.io - hosted zone and every record set',
    Resources,
    Outputs: {
        HostedZoneId: {
            Value: cf.ref('Zone')
        },
        NameServers: {
            Value: cf.join(', ', cf.getAtt('Zone', 'NameServers'))
        }
    }
};

import { Upload, FileCode2, Database, FlaskConical, Download } from 'lucide-react'
import MagnificationDock from '@/sd-components/92e48665-ebf7-4173-98d2-a1d488decf45'

export default function HelixCommandDock({
  onEncodeClick,
  onDecodeClick,
  onVaultScroll,
  onMutationClick,
  onExportAll,
  activeView,
}) {
  const items = [
    {
      id: 'encode',
      label: 'ENCODE FILE',
      icon: <Upload size={20} strokeWidth={2.5} />,
      onClick: onEncodeClick,
      active: activeView === 'encode',
    },
    {
      id: 'decode',
      label: 'DECODE FASTA',
      icon: <FileCode2 size={20} strokeWidth={2.5} />,
      onClick: onDecodeClick,
      active: activeView === 'decode',
    },
    {
      id: 'vault',
      label: 'STORED STRANDS',
      icon: <Database size={20} strokeWidth={2.5} />,
      onClick: onVaultScroll,
      active: activeView === 'vault',
    },
    {
      id: 'mutation',
      label: 'MUTATION LAB',
      icon: <FlaskConical size={20} strokeWidth={2.5} />,
      onClick: onMutationClick,
      active: activeView === 'mutation',
    },
    {
      id: 'export',
      label: 'EXPORT .FASTA',
      icon: <Download size={20} strokeWidth={2.5} />,
      onClick: onExportAll,
      variant: 'navy',
    },
  ]

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
      <MagnificationDock
        items={items}
        spring={{ mass: 0.1, stiffness: 220, damping: 14 }}
        panelHeight={68}
        baseItemSize={48}
        magnification={74}
        distance={180}
      />
    </div>
  )
}
